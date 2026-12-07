# syntax=docker/dockerfile:1
# Production image for the docs site (ui.bzr.lt). See DEPLOY.md.

FROM node:24-alpine AS base
# corepack picks the pnpm version from package.json "packageManager".
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY docs/package.json docs/package.json
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
# build:registry (registry JSON + compiled styles, both gitignored) then next build.
RUN pnpm --filter=docs build && rm -rf docs/.next/cache

# The whole workspace, not Next's standalone output: next start needs the
# generated registry files under docs/public and docs/styles, and pnpm's
# symlinked node_modules.
FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app /app
USER node
WORKDIR /app/docs
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "-p", "3000"]
