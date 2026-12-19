#!/usr/bin/env bash
# Matar Pièces Auto — installation en une commande sur le serveur Oracle existant.
# Idempotent et prudent : ne casse pas l'autre site (keurmagueye) déjà servi par Caddy.
#
# Usage :
#   curl -fsSL https://raw.githubusercontent.com/gueye033/matarpieceauto/main/deploy/oracle-install.sh | sudo bash
# Options (variables d'environnement) :
#   ADMIN_EMAIL=vous@exemple.com        e-mail de connexion admin (défaut : admin@matarpieceauto.local)
#   ENABLE_AUTO_UPDATE=1                active la mise à jour auto toutes les 5 minutes (défaut : désactivée)
#   APP_PORT=3100                       port local de l'application (défaut : 3100, lié à 127.0.0.1)
set -euo pipefail

REPO_URL="https://github.com/gueye033/matarpieceauto.git"
APP_DIR="/opt/matarpieceauto"
DOMAIN="matarpieceauto.129-151-227-155.sslip.io"
SITE_URL="https://${DOMAIN}"
WHATSAPP_NUMBER="221779493508"
APP_PORT="${APP_PORT:-3100}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@matarpieceauto.local}"
ENABLE_AUTO_UPDATE="${ENABLE_AUTO_UPDATE:-0}"
ENV_FILE="${APP_DIR}/.env.production"
GENERATED_ADMIN_PASSWORD=""

log()  { printf '\n==> %s\n' "$*"; }
warn() { printf '\n⚠️  %s\n' "$*" >&2; }
die()  { printf '\n❌ %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Lancez ce script avec sudo : curl -fsSL https://raw.githubusercontent.com/gueye033/matarpieceauto/main/deploy/oracle-install.sh | sudo bash"
command -v curl >/dev/null 2>&1 || die "curl est introuvable sur ce serveur."

# ---------------------------------------------------------------- paquets
install_packages() {
  # $* = noms de paquets (apt) ; pour dnf, l'appelant adapte si besoin.
  if command -v apt-get >/dev/null 2>&1; then
    DEBIAN_FRONTEND=noninteractive apt-get update -qq
    DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$@"
  elif command -v dnf >/dev/null 2>&1; then
    dnf install -y "$@"
  elif command -v yum >/dev/null 2>&1; then
    yum install -y "$@"
  else
    die "Gestionnaire de paquets introuvable (ni apt, ni dnf/yum). Installez git et docker manuellement, puis relancez."
  fi
}

log "Vérification des outils (git, docker, compose)"
command -v git >/dev/null 2>&1 || install_packages git
if ! command -v docker >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1; then
    install_packages docker.io docker-compose-v2 || install_packages docker.io docker-compose-plugin
  else
    install_packages docker docker-compose-plugin || install_packages docker
  fi
fi
command -v docker >/dev/null 2>&1 || die "docker reste introuvable après installation."
if command -v systemctl >/dev/null 2>&1; then
  systemctl enable --now docker >/dev/null 2>&1 || true
fi
docker info >/dev/null 2>&1 || die "Le service docker ne répond pas. Vérifiez : systemctl status docker"
if docker compose version >/dev/null 2>&1; then
  COMPOSE=(docker compose)
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE=(docker-compose)
else
  die "Le plugin docker compose est introuvable. Installez-le, puis relancez ce script."
fi

# ---------------------------------------------------------------- code source
log "Récupération du code dans ${APP_DIR}"
if [ -d "${APP_DIR}/.git" ]; then
  git -C "${APP_DIR}" pull --ff-only
elif [ -e "${APP_DIR}" ] && [ -n "$(ls -A "${APP_DIR}" 2>/dev/null)" ]; then
  die "${APP_DIR} existe déjà et n'est pas un dépôt git. Déplacez-le ou supprimez-le, puis relancez."
else
  git clone --branch main "${REPO_URL}" "${APP_DIR}"
fi
cd "${APP_DIR}"

# ---------------------------------------------------------------- configuration
if [ -f "${ENV_FILE}" ]; then
  log "Configuration existante conservée (${ENV_FILE}) — aucun secret régénéré."
else
  log "Génération de la configuration de production (secrets aléatoires)"
  command -v openssl >/dev/null 2>&1 || install_packages openssl
  GENERATED_ADMIN_PASSWORD="$(openssl rand -hex 12)"
  umask 077
  cat > "${ENV_FILE}" <<EOF
# Matar Pièces Auto — production (généré par deploy/oracle-install.sh, NE JAMAIS committer)
POSTGRES_DB=matarpieceauto
POSTGRES_USER=matar
POSTGRES_PASSWORD=$(openssl rand -hex 24)
APP_PORT=${APP_PORT}
NEXT_PUBLIC_STORE_NAME="Matar Pièces Auto"
NEXT_PUBLIC_SITE_URL="${SITE_URL}"
NEXT_PUBLIC_WHATSAPP_NUMBER="${WHATSAPP_NUMBER}"
NEXT_PUBLIC_PHONE="+221 77 949 35 08"
ADMIN_EMAIL="${ADMIN_EMAIL}"
ADMIN_PASSWORD=${GENERATED_ADMIN_PASSWORD}
SESSION_SECRET=$(openssl rand -hex 32)
EOF
  chmod 600 "${ENV_FILE}"
fi
# Port réellement configuré (utile lors des relances)
CONFIGURED_PORT="$(grep -E '^APP_PORT=' "${ENV_FILE}" | tail -1 | cut -d= -f2 | tr -d '"[:space:]' || true)"
APP_PORT="${CONFIGURED_PORT:-$APP_PORT}"

# ---------------------------------------------------------------- démarrage
log "Construction et démarrage des conteneurs (application + PostgreSQL)"
"${COMPOSE[@]}" --env-file .env.production up -d --build

log "Attente de la réponse de l'application sur 127.0.0.1:${APP_PORT}"
READY=0
for _ in $(seq 1 60); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${APP_PORT}/" 2>/dev/null; then READY=1; break; fi
  sleep 3
done
if [ "${READY}" -ne 1 ]; then
  warn "L'application ne répond pas encore. État des conteneurs :"
  "${COMPOSE[@]}" --env-file .env.production ps || true
  warn "Logs récents : cd ${APP_DIR} && docker compose --env-file .env.production logs --tail=100 app"
  die "Démarrage non confirmé, Caddy n'a pas été touché."
fi
log "Application en ligne en local ✔"

# ---------------------------------------------------------------- seed exemples (base vide uniquement)
PRODUCT_COUNT="$("${COMPOSE[@]}" --env-file .env.production exec -T db \
  psql -U matar -d matarpieceauto -tAc 'SELECT count(*) FROM "Product";' 2>/dev/null | tr -d '[:space:]' || echo "?")"
if [ "${PRODUCT_COUNT}" = "0" ]; then
  log "Base vide : ajout des pièces d'exemple [EXEMPLE] (à remplacer dans l'admin)"
  "${COMPOSE[@]}" --env-file .env.production exec -T app node prisma/seed.mjs \
    || warn "Seed non appliqué. Commande manuelle : cd ${APP_DIR} && docker compose --env-file .env.production exec app node prisma/seed.mjs"
elif [ "${PRODUCT_COUNT}" = "?" ]; then
  warn "Impossible de vérifier si la base est vide ; seed non lancé."
  warn "Si besoin : cd ${APP_DIR} && docker compose --env-file .env.production exec app node prisma/seed.mjs"
else
  log "Base déjà peuplée (${PRODUCT_COUNT} produits) : seed ignoré."
fi

# ---------------------------------------------------------------- Caddy
CADDY_BLOCK="${DOMAIN} {
    reverse_proxy 127.0.0.1:${APP_PORT}
}"
CADDY_DONE=0

configure_caddy_file() {
  # $1 = chemin du Caddyfile sur l'hôte ; $2 = commande de reload (chaîne)
  local caddyfile="$1" reload_cmd="$2"
  if grep -qF "${DOMAIN}" "${caddyfile}"; then
    log "Caddy : le bloc ${DOMAIN} existe déjà, rien à modifier."
    CADDY_DONE=1
    return 0
  fi
  local backup="${caddyfile}.bak-matarpieceauto-$(date +%Y%m%d%H%M%S)"
  cp -a "${caddyfile}" "${backup}"
  printf '\n# Matar Pièces Auto (ajouté par deploy/oracle-install.sh)\n%s\n' "${CADDY_BLOCK}" >> "${caddyfile}"
  if command -v caddy >/dev/null 2>&1; then
    if ! caddy validate --config "${caddyfile}" --adapter caddyfile >/dev/null 2>&1; then
      cp -a "${backup}" "${caddyfile}"
      warn "Validation Caddy échouée : fichier restauré depuis ${backup}, l'autre site n'est pas touché."
      return 1
    fi
  fi
  if eval "${reload_cmd}"; then
    log "Caddy : bloc ajouté et rechargé ✔ (sauvegarde : ${backup})"
    CADDY_DONE=1
    return 0
  fi
  cp -a "${backup}" "${caddyfile}"
  warn "Rechargement Caddy échoué : fichier restauré depuis ${backup}."
  return 1
}

log "Configuration de Caddy (HTTPS) sans toucher à l'autre site"
if [ -f /etc/caddy/Caddyfile ] && command -v systemctl >/dev/null 2>&1 \
   && systemctl list-unit-files caddy.service >/dev/null 2>&1; then
  configure_caddy_file /etc/caddy/Caddyfile "systemctl reload caddy" || true
fi
if [ "${CADDY_DONE}" -ne 1 ]; then
  # Caddy en conteneur ? On cherche un montage Caddyfile non ambigu.
  CADDY_CONTAINER="$(docker ps --format '{{.Names}} {{.Image}}' | awk 'tolower($0) ~ /caddy/ {print $1; exit}')"
  if [ -n "${CADDY_CONTAINER:-}" ]; then
    HOST_CADDYFILE="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/etc/caddy/Caddyfile"}}{{.Source}}{{end}}{{end}}' "${CADDY_CONTAINER}" 2>/dev/null || true)"
    if [ -n "${HOST_CADDYFILE}" ] && [ -f "${HOST_CADDYFILE}" ]; then
      configure_caddy_file "${HOST_CADDYFILE}" \
        "docker exec ${CADDY_CONTAINER} caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile" || true
    fi
  fi
fi
if [ "${CADDY_DONE}" -ne 1 ]; then
  warn "Configuration Caddy introuvable ou ambiguë : rien n'a été modifié."
  warn "Ajoutez ce bloc à votre Caddyfile, puis rechargez Caddy :"
  printf '\n%s\n\n' "${CADDY_BLOCK}" >&2
fi

# ---------------------------------------------------------------- mise à jour automatique (optionnelle)
if [ "${ENABLE_AUTO_UPDATE}" = "1" ]; then
  log "Activation de la mise à jour automatique (toutes les 5 minutes)"
  cat > /usr/local/bin/matarpieceauto-update.sh <<'EOS'
#!/usr/bin/env bash
set -euo pipefail
exec 9>/var/lock/matarpieceauto-update.lock
flock -n 9 || exit 0
cd /opt/matarpieceauto
before="$(git rev-parse HEAD)"
git pull --ff-only --quiet
after="$(git rev-parse HEAD)"
if [ "${before}" != "${after}" ]; then
  docker compose --env-file .env.production up -d --build
fi
EOS
  chmod +x /usr/local/bin/matarpieceauto-update.sh
  cat > /etc/cron.d/matarpieceauto-update <<'EOS'
*/5 * * * * root /usr/local/bin/matarpieceauto-update.sh >> /var/log/matarpieceauto-update.log 2>&1
EOS
  chmod 644 /etc/cron.d/matarpieceauto-update
  log "Mise à jour automatique activée ✔ (désactiver : rm /etc/cron.d/matarpieceauto-update)"
else
  log "Mise à jour automatique NON activée (relancer avec ENABLE_AUTO_UPDATE=1 pour l'activer)."
fi

# ---------------------------------------------------------------- résumé
cat <<EOF

============================================================
✅ Matar Pièces Auto est installé sur ce serveur.

🌐 Site      : ${SITE_URL}
🔐 Admin     : ${SITE_URL}/admin
   E-mail    : ${ADMIN_EMAIL}
EOF
if [ -n "${GENERATED_ADMIN_PASSWORD}" ]; then
  cat <<EOF
   Mot de passe admin (généré, affiché UNE SEULE FOIS) :
   👉 ${GENERATED_ADMIN_PASSWORD}
   ⚠️  Notez-le maintenant dans un endroit sûr. Il est aussi dans
      ${ENV_FILE} (lisible uniquement par root).
EOF
else
  echo "   Mot de passe : celui déjà présent dans ${ENV_FILE}"
fi
cat <<EOF

📋 Commandes utiles :
   Logs        : cd ${APP_DIR} && docker compose --env-file .env.production logs -f app
   Redémarrer  : cd ${APP_DIR} && docker compose --env-file .env.production restart app
   Mettre à jour : cd ${APP_DIR} && git pull && docker compose --env-file .env.production up -d --build
   Sauvegarde base : cd ${APP_DIR} && docker compose --env-file .env.production exec -T db pg_dump -U matar matarpieceauto > sauvegarde-\$(date +%F).sql

Les pièces affichées sont des exemples [EXEMPLE] : remplacez-les par vos
vraies pièces, prix et photos depuis l'administration.
============================================================
EOF
