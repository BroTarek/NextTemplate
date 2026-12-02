# syntax=docker/dockerfile:1.7
# ─────────────────────────────────────────────────────────────────────────────
# Production image for Next.js `output: "standalone"` (next.config.ts).
# Multi-stage: only the traced runtime files reach the final image
# (≈ 150 MB instead of ≈ 1.5 GB with full node_modules).
#
#   docker build \
#     --build-arg NEXT_PUBLIC_APP_URL=https://app.example.com \
#     --build-arg NEXT_PUBLIC_SENTRY_DSN=... \
#     --secret id=sentry_token,env=SENTRY_AUTH_TOKEN \
#     -t next-template:$(git rev-parse --short HEAD) .
#
#   docker run -p 3000:3000 --env-file .env.production.local next-template:<sha>
#
# NEXT_PUBLIC_* values are inlined into the JS bundle AT BUILD TIME, so they are
# build args. Server-only secrets (API_URL, JWT_JWKS_URL, OIDC_*) are read at
# RUNTIME from the container environment and never baked into the image.
# ─────────────────────────────────────────────────────────────────────────────

ARG NODE_VERSION=22-alpine

# 1. Dependencies (cached until package-lock.json changes)
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# 2. Build
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_API_URL=/api/bff
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_POSTHOG_KEY
ARG NEXT_PUBLIC_ROOT_DOMAIN
ARG NEXT_PUBLIC_RELEASE
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_API_MOCKING=disabled \
    # Runtime-only server variables are not available during the build.
    SKIP_ENV_VALIDATION=1
# The Sentry token is a BuildKit secret: used to upload source maps, never stored in a layer.
RUN --mount=type=secret,id=sentry_token \
    SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_token 2>/dev/null || true)" npm run build

# 3. Runtime
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# Never run as root inside the container.
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
# Orchestrators (Docker, Kubernetes, ECS) restart the container if this fails.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]
