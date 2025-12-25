# Multi-stage build: build with node, serve with nginx (production-ready)
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies (cache package.json)
COPY package*.json ./
RUN npm ci --silent

# Copy source and build
COPY . .
RUN npm run build

# Runtime image
FROM nginx:stable-alpine AS runner
# runtime deps for envsubst
RUN apk add --no-cache gettext bash

# Copy built site
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx template (rendered at container start) and entrypoint
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 80
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]