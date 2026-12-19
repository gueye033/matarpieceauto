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
# Images du site (Pexels, libres de droits) téléchargées au build si absentes
RUN apk add --no-cache curl && mkdir -p public/images && \
  for pair in "hero 4488641 1920" "moteur 3807277 900" "freinage 3806288 900" "suspension 6870328 900" "pneus-jantes 6870325 900" "interieur 10187158 900"; do \
    set -- $pair; \
    [ -s "public/images/$1.jpg" ] || curl -fsSL "https://images.pexels.com/photos/$2/pexels-photo-$2.jpeg?auto=compress&cs=tinysrgb&w=$3" -o "public/images/$1.jpg"; \
  done
# Variables publiques figées au build (surchageables via --build-arg / compose)
ARG NEXT_PUBLIC_STORE_NAME="Matar Pièces Auto"
ARG NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ARG NEXT_PUBLIC_WHATSAPP_NUMBER="221778374099"
ARG NEXT_PUBLIC_PHONE="+221 77 837 40 99"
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
