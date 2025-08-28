# Etapa 1: build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Ajusta si tu build usa variables de entorno (REACT_APP_*)
RUN npm run build

# Etapa 2: serve estático con NGINX
FROM nginx:1.27-alpine
# borra la conf por defecto y agrega la tuya
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
