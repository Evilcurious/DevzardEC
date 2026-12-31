# ---- Dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# ---- Build ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Allow the build to read .env for NEXT_PUBLIC_* inlining if present.
RUN npm run build

# ---- Runtime ----
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATA_DIR=/app/data

# Run as a non-root user for security.
RUN addgroup -S devzard && adduser -S devzard -G devzard

RUN mkdir -p /app/data/uploads && chown -R devzard:devzard /app

COPY --from=builder --chown=devzard:devzard /app/package.json ./package.json
COPY --from=builder --chown=devzard:devzard /app/node_modules ./node_modules
COPY --from=builder --chown=devzard:devzard /app/.next ./.next
COPY --from=builder --chown=devzard:devzard /app/next.config.js ./next.config.js
COPY --from=builder --chown=devzard:devzard /app/public ./public

USER devzard

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["npm", "run", "start"]
