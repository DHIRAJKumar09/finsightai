# Stage 1: Build React application
FROM node:26-bookworm-slim AS builder

WORKDIR /app

RUN npm install -g pnpm@12.30.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

COPY apps/web/package.json apps/web/package.json
COPY tests/e2e/package.json tests/e2e/package.json

RUN pnpm --filter web... install --frozen-lockfile

COPY apps/web/ apps/web/

RUN pnpm --filter web run build

# Stage 2: Serve production application
FROM nginx:stable-alpine AS runtime

COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
