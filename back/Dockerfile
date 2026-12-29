FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS test
RUN npm ci --no-audit --no-fund
COPY . .
CMD ["npm","test"]

FROM base AS production
RUN npm ci --omit=dev --no-audit --no-fund
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm","start"]
