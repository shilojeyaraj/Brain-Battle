# syntax=docker/dockerfile:1

# =============================================================================
# Multi-stage Dockerfile for the Brain Battle Next.js app.
#
# Produces a minimal runtime image using Next.js "standalone" output
# (requires `output: 'standalone'` in next.config.ts).
#
# We use Debian "slim" rather than Alpine because this app depends on native
# modules (node-canvas / pdfjs) that need Cairo/Pango system libraries, which
# are simpler and more reliable to install on Debian than on musl/Alpine.
# =============================================================================

# ----------------------------------------------------------------------------
# Stage 1: install dependencies (with native build toolchain for canvas)
# ----------------------------------------------------------------------------
FROM node:20-bookworm-slim AS deps
WORKDIR /app

# Build tools + Cairo/Pango/JPEG/GIF/SVG headers required to compile node-canvas
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential python3 pkg-config \
    libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev \
  && rm -rf /var/lib/apt/lists/*

# Install against the committed lockfile for reproducible builds
COPY package.json package-lock.json ./
RUN npm ci

# ----------------------------------------------------------------------------
# Stage 2: build the Next.js app
# ----------------------------------------------------------------------------
FROM node:20-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js reads NEXT_PUBLIC_* at build time; pass them as build args if needed.
RUN npm run build

# ----------------------------------------------------------------------------
# Stage 3: minimal runtime image
# ----------------------------------------------------------------------------
FROM node:20-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Runtime shared libraries for node-canvas (no -dev headers needed here)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libcairo2 libpango-1.0-0 libpangocairo-1.0-0 libjpeg62-turbo libgif7 librsvg2-2 \
  && rm -rf /var/lib/apt/lists/*

# Run as a non-root user
RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

# Standalone server bundles only the files needed to run
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

# Lightweight container healthcheck against the app's /api/health endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
