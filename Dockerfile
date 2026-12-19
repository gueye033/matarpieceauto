# Matar Pièces Auto — image de production (Next.js standalone)
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Images du site téléchargées au build si absentes (URLs sources stables)
RUN apk add --no-cache curl && mkdir -p public/images/pieces && \
  for pair in "hero 4488641 1920" "moteur 4439588 900" "pneus-jantes 37350766 900" "interieur 4606346 900" "filtres 12555014 900" "eclairage-audio 4439585 900"; do \
    set -- $pair; \
    [ -s "public/images/$1.jpg" ] || curl -fsSL "https://images.pexels.com/photos/$2/pexels-photo-$2.jpeg?auto=compress&cs=tinysrgb&w=$3" -o "public/images/$1.jpg"; \
  done && \
  dl() { [ -s "$1" ] || curl -fsSL --retry 3 -A "Mozilla/5.0" "$2" -o "$1" || cp public/images/hero.jpg "$1"; }; \
  dl public/images/freinage.jpg "https://icep.at/wp-content/uploads/2021/02/Mechaniker_James-Mwangi-Muchinga_700.jpg" && \
  dl public/images/suspension.jpg "https://africanmusings.com/wp-content/uploads/2023/11/mechanic-1.jpg" && \
  dl public/images/huiles-liquides.jpg "https://cdnoil.ng/wp-content/uploads/2025/06/mech.png" && \
  dl public/images/pieces/phare-208.jpg "https://krik.bg/storage/li/11cfff/b977300a4e7495913128d9e72b11/lyava-predna-farove-peugeot-208-i-eu-org-komplekt-bez-defekti_13.jpg" && \
  dl public/images/pieces/alternateur-clio.jpg "https://5.imimg.com/data5/SELLER/Default/2025/9/547831200/KT/SD/TE/143634467/automotive-alternator-500x500.jpg" && \
  dl public/images/pieces/demarreur-308.jpg "https://www.metavparts.com.au/assets/alt_4/METAV7836.jpg" && \
  dl public/images/pieces/amortisseur-captur.jpg "https://img.gh-parts.eu/ebay/mini/pcs/GH-304325-3.JPG" && \
  dl public/images/pieces/plaquettes-3008.jpg "https://evaccessories.co.uk/wp-content/uploads/2023/11/Brake-Pads-730x450-1.jpg" && \
  dl public/images/pieces/embrayage-megane.jpg "https://sc04.alicdn.com/kf/Ha2d114cc96c443f98889e29810f8dbf4L/OEM-9181056-Clutch-Disc-Clutch-pressure.jpg" && \
  dl public/images/pieces/retroviseur-c3.jpg "https://ae04.alicdn.com/kf/Sc41380c3728b4c36a45392077bda5e7bt.jpg" && \
  dl public/images/pieces/jante-duster.jpg "https://images.pexels.com/photos/11836450/pexels-photo-11836450.jpeg?auto=compress&cs=tinysrgb&w=900"
# Variables publiques figées au build (surchageables via --build-arg / compose)
ARG NEXT_PUBLIC_STORE_NAME="Matar Pièces Auto"
ARG NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ARG NEXT_PUBLIC_WHATSAPP_NUMBER="221779493508"
ARG NEXT_PUBLIC_PHONE="+221 77 949 35 08"
ENV NEXT_PUBLIC_STORE_NAME=$NEXT_PUBLIC_STORE_NAME \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER \
    NEXT_PUBLIC_PHONE=$NEXT_PUBLIC_PHONE \
    NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

FROM node:22-alpine AS runner
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl wget
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Prisma CLI + schéma pour appliquer le schéma au démarrage (db push).
# Copie complète de node_modules : la CLI Prisma a des dépendances
# transitives (effect, c12, …) absentes du tracé standalone de Next.js.
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
RUN mkdir -p public/uploads && chown -R nextjs:nodejs public/uploads
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null 2>&1 || exit 1
# Applique le schéma PostgreSQL puis démarre le serveur standalone.
# Pour un premier peuplement de démonstration (optionnel) :
#   docker compose exec app node -e "console.log('voir README : seed')"
CMD ["sh", "-c", "node node_modules/prisma/build/index.js db push --skip-generate && node server.js"]
