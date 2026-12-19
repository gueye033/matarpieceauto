# Matar Pièces Auto — boutique de pièces détachées (Sénégal)

Site e-commerce full stack de pièces automobiles neuves et d'occasion :
catalogue filtrable par véhicule, panier, commandes, gestion de stock,
administration, demandes clients et contact WhatsApp.

**État (phase 1)** : boutique + admin + API fonctionnels. Aucun paiement en
ligne pour le moment (pas de compte Wave Business) : les commandes sont
enregistrées « en attente » et confirmées par WhatsApp/téléphone. L'architecture
est prête pour brancher Wave ensuite. Le catalogue livré est un **seed de
démonstration clairement étiqueté `[EXEMPLE]`**, à remplacer par les vraies pièces.

- Nom affiché : **Matar Pièces Auto** (configurable, `NEXT_PUBLIC_STORE_NAME`)
- WhatsApp / téléphone : **+221 77 949 35 08** (configurable, voir ci-dessous)

## Stack et architecture

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS 4** : un seul projet
  pour la boutique, l'administration et l'API REST JSON (`/api/...`).
- **PostgreSQL + Prisma** : schéma dans `prisma/schema.prisma`.
- **Validation serveur** : zod sur toutes les entrées API.
- **Admin** : connexion par variables d'environnement + cookie de session
  signé HMAC (httpOnly), limitation des tentatives de connexion.
- **SEO** : metadata, URLs propres `/produit/[slug]`, `sitemap.xml`,
  `robots.txt`, données structurées Schema.org `Product` (prix XOF).

```
src/app/            pages boutique, admin, routes API, sitemap, robots
src/components/     panier (contexte), cartes produits, formulaires admin
src/lib/            prisma, auth, validation, logique stock, WhatsApp, requêtes produits
prisma/             schéma + seed de démonstration
tests/              tests unitaires de la logique stock/commande (vitest)
```

## Schéma de base de données

`User` (rôles ADMIN / VENDEUR / CLIENT), `Category`, `VehicleBrand`,
`VehicleModel`, `Product` (SKU unique, prix FCFA entier, état NEUF/OCCASION,
stock, seuil d'alerte, statut), `ProductImage`, `ProductCompatibility`
(modèle + plage d'années), `Order`, `OrderItem`, `Payment` (prêt pour Wave),
`StockMovement` (historique signé : entrée, sortie, vente, ajustement, retour),
`CustomerRequest`.

Règles stock : à la création d'une commande, les lignes produits sont
verrouillées (`SELECT ... FOR UPDATE`) dans une transaction, le stock est
revérifié puis décrémenté, et chaque vente crée un `StockMovement`.
Stock insuffisant = commande refusée (409). L'annulation d'une commande
remet le stock et trace les mouvements de retour.

## API REST (JSON)

Publique :

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/products?q=&categorie=&marque=&modele=&annee=&etat=&disponible=1` | Catalogue filtrable |
| GET | `/api/products/[slug]` | Fiche produit |
| GET | `/api/categories` | Catégories |
| GET | `/api/vehicles` | Marques et modèles |
| POST | `/api/orders` | Créer une commande (stock transactionnel) |
| POST | `/api/requests` | Demande de renseignements |

Admin (cookie de session requis) :

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/admin/login` / `/api/admin/logout` | Session admin |
| GET/POST | `/api/admin/products` | Liste / création produit |
| PATCH/DELETE | `/api/admin/products/[id]` | Modification / masquage (désactivation douce) |
| POST | `/api/admin/stock` | Ajustement de stock tracé |
| PATCH | `/api/admin/orders/[id]` | Statut de commande (annulation = retour stock) |
| GET/PATCH | `/api/admin/requests` | Demandes clients et statuts |
| POST | `/api/admin/upload` | Upload photo (JPEG/PNG/WebP/AVIF, 5 Mo max) |

## Installation locale

Prérequis : Node.js 20+, PostgreSQL (local, Docker ou managé).

```bash
npm install
cp .env.example .env   # puis remplir DATABASE_URL et les secrets admin
npm run db:push        # crée les tables (ou npm run db:migrate en dev suivi)
npm run db:seed        # catalogue de DÉMONSTRATION (exemples à remplacer)
npm run dev            # http://localhost:3000
```

Administration : http://localhost:3000/admin — identifiants = `ADMIN_EMAIL` /
`ADMIN_PASSWORD` du fichier `.env`. **Changer le mot de passe et
`SESSION_SECRET` avant toute mise en ligne.**

Vérifications :

```bash
npm run typecheck
npm test
npm run build
```

## Variables d'environnement

Voir `.env.example`. Principales :

- `DATABASE_URL` — PostgreSQL (obligatoire).
- `NEXT_PUBLIC_STORE_NAME` — nom affiché (défaut : Matar Pièces Auto).
- `NEXT_PUBLIC_SITE_URL` — URL publique (SEO/sitemap).
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — numéro WhatsApp au format international
  sans `+` (défaut documenté : `221779493508`, soit +221 77 949 35 08).
  Vide = boutons WhatsApp masqués proprement.
- `NEXT_PUBLIC_PHONE` — téléphone affiché (défaut : +221 77 949 35 08).
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET` — accès admin.

## Photos

En phase 1, l'admin peut téléverser des photos depuis le téléphone ou
l'ordinateur (aperçu, suppression, première photo = image principale) ou
coller une URL d'image. L'upload écrit dans `public/uploads/` : adapté au
développement et à un serveur unique avec disque persistant. **Sur un
hébergement à disque éphémère (Vercel, etc.), brancher un stockage cloud**
(Cloudinary, S3, Supabase Storage) et ne conserver que les URL en base —
seule la route `/api/admin/upload` est à adapter.

## Mise en ligne

Le projet est prêt pour la production : `Dockerfile` (Next.js standalone),
`docker-compose.yml` (application + PostgreSQL avec volumes et healthchecks)
et `.env.production.example` (sans aucun secret réel).

### Route A — Serveur Oracle existant (Docker + Caddy), recommandée

Même principe que l'autre site déjà hébergé chez Oracle : un conteneur par
service, Caddy en façade pour le HTTPS.

**Installation en une commande** (à lancer une fois sur le serveur, en SSH) :

```bash
curl -fsSL https://raw.githubusercontent.com/gueye033/matarpieceauto/main/deploy/oracle-install.sh | sudo bash
```

Le script `deploy/oracle-install.sh` est idempotent (relançable sans danger)
et prudent vis-à-vis de l'autre site déjà servi par Caddy. Il installe
git/docker si besoin, clone ou met à jour le code dans `/opt/matarpieceauto`,
génère `.env.production` avec des secrets aléatoires (jamais commités),
démarre l'application + PostgreSQL, ajoute les pièces d'exemple si la base
est vide, puis ajoute le bloc Caddy
`matarpieceauto.129-151-227-155.sslip.io` (sauvegarde du Caddyfile avant
modification, validation, rechargement ; si Caddy est introuvable, il affiche
le bloc à ajouter sans rien écraser). L'application n'écoute que sur
`127.0.0.1:3100`, derrière Caddy.

⚠️ **Notez le mot de passe administrateur affiché à la fin de l'installation**
(il n'est affiché qu'une fois ; il reste lisible par root dans
`/opt/matarpieceauto/.env.production`).

Options : `ADMIN_EMAIL=vous@exemple.com` pour l'e-mail admin,
`ENABLE_AUTO_UPDATE=1` pour activer la mise à jour automatique toutes les
5 minutes (désactivée par défaut), par exemple :
`curl -fsSL …/oracle-install.sh | sudo ENABLE_AUTO_UPDATE=1 bash`.

Ensuite : sauvegardes par `pg_dump` régulier du conteneur `db` et copie du
volume `uploads` ; mise à jour manuelle par
`cd /opt/matarpieceauto && git pull && docker compose --env-file .env.production up -d --build`.

### Route B — Hébergeur managé

Vercel / Railway / Render + PostgreSQL managé (Neon, Supabase…) :
déploiement automatique depuis GitHub, HTTPS inclus, variables
d'environnement définies chez l'hébergeur (mêmes noms que
`.env.production.example`, plus `DATABASE_URL` fournie par le service).
Attention : disque éphémère, donc stockage photos cloud obligatoire
(voir section Photos) et coûts mensuels à vérifier au moment du choix.

Dans les deux cas : aucun paiement Wave tant que le compte Wave Business
n'est pas actif ; les commandes se confirment par WhatsApp/téléphone.

## Reste à brancher (phases suivantes)

- **Vraies pièces** : remplacer le seed `[EXEMPLE]` (admin ou import), vraies photos et prix.
- **Wave** : ouvrir un compte Wave Business, vérifier l'accès API/checkout,
  créer le paiement côté serveur, vérifier les notifications (webhook signé),
  gérer idempotence et doubles paiements. Aucun paiement simulé en attendant.
- **Domaine** et identité définitive, adresse/horaires/mentions légales de l'atelier.
- **Stockage images cloud** si hébergement éphémère (voir ci-dessus).
- **Comptes vendeurs** (table `User` prête) si plusieurs personnes gèrent la boutique.
- Sauvegardes automatiques de la base et suivi d'erreurs en production.
