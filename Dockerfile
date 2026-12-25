# syntax=docker/dockerfile:1.29@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183

# Both stages start from this one pinned base, so Renovate bumps one digest.
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS base
WORKDIR /app

FROM base AS deps
# No glob on the lockfile: the build fails without it, and `npm ci` fails when
# it disagrees with package.json.
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --no-audit --no-fund

FROM base AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0

# Temporary exception to the "No `apk add`" design below (#218).
# Fetch the BusyBox wget fix from Alpine. Remove this step when the
# pinned base ships BusyBox 1.38.0-r12 or later.
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client

# No `apk add`. The server makes no outbound requests, so it needs no CA
# certificates. No dumb-init either: production runs the container with
# `--init` (AGENTS.md, Deployment). That init reaps orphans, such as those a
# health check command can leave. Without it, node is PID 1: it still stops
# on SIGTERM and SIGINT, but reaps nothing.

# These COPY lines are the allowlist of what ships: server.js, site.js,
# package.json, production node_modules, and every file site.js serves. That
# is HTML_PAGES, NOT_FOUND_HTML and ROOT_FILES by name (site.js also imports
# profile.js, which imports data.js), and the images and fonts by the
# extension ASSET_DIRS gives them, so the *.webp.json sidecars and OFL-*.txt
# licences stay out. A new page or ROOT_FILES entry needs a line here too,
# and a new ASSET_DIRS directory or extension a matching glob; CI runs
# scripts/check-image.js in the image to catch drift.
# The files stay owned by root, so the server cannot change them.
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js site.js ./
COPY index.html 404.html data.js profile.js app.js styles.css \
     photo.png favicon.svg simon-brunou-cv.pdf robots.txt sitemap.xml ./
COPY images/*.webp images/
COPY fonts/*.woff2 fonts/

# The server never runs npm (CMD runs node), and npm's bundled packages are
# the only HIGH or CRITICAL advisories Trivy found in the image (#180). The
# deps stage keeps npm for `npm ci`. The base ships no corepack or yarn.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

# The base image's unprivileged user.
USER node
EXPOSE 3000
# Coolify replaces this with its own check of the same URL (curl, falling back
# to wget), so busybox wget must stay in the image. 127.0.0.1, not localhost:
# in Alpine localhost resolves to ::1 first, and the server listens on IPv4.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:3000/healthz >/dev/null || exit 1

CMD ["node", "server.js"]
