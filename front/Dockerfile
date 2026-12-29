# Etapa 1: build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .

# Nos aseguramos de que React vea el archivo .env.production como el principal
RUN cp .env.production .env || true

ARG REACT_APP_SHOW_RAG_SOURCES=false
RUN npm run build

# Etapa 2: serve estático con NGINX
FROM nginx:1.27-alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]