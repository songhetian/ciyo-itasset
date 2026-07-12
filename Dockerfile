# ---- 构建阶段 ----
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

FROM base AS install
WORKDIR /app
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY shared/package.json ./shared/
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/
RUN pnpm install --frozen-lockfile

# ---- 后端构建 ----
FROM install AS build-backend
COPY shared/ ./shared/
COPY backend/ ./backend/
WORKDIR /app/backend
RUN npx prisma generate
RUN tsc

# ---- 前端构建 ----
FROM install AS build-frontend
COPY shared/ ./shared/
COPY frontend/ ./frontend/
WORKDIR /app/frontend
RUN pnpm build

# ---- 后端运行时 ----
FROM node:22-alpine AS backend
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
RUN apk add --no-cache openssl

# 只复制运行时需要的文件
COPY --from=build-backend /app/backend/dist ./dist
COPY --from=build-backend /app/backend/node_modules ./node_modules
COPY --from=build-backend /app/backend/prisma ./prisma
COPY --from=build-backend /app/shared ./shared
COPY --from=build-backend /app/node_modules/.pnpm ./node_modules/.pnpm
COPY --from=build-backend /app/pnpm-workspace.yaml ./

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "dist/index.js"]

# ---- 前端运行时 (nginx) ----
FROM nginx:alpine AS frontend
COPY --from=build-frontend /app/frontend/dist /usr/share/nginx/html
COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # SPA 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理到后端
    location /api/ {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存
    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 1000;
}
EOF

EXPOSE 80
