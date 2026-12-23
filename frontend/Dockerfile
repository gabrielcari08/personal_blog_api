# ==============================================================================
# FRONTEND — Vite + React + Tailwind CSS v4
# Etapas: deps -> dev (docker-compose) / build -> production (nginx estatico)
# ==============================================================================

# Dependencias reproducibles compartidas por las etapas de desarrollo y build.
FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

# ==============================================================================
# ETAPA DE DESARROLLO (hot reload; usada por docker-compose con target: dev)
# ==============================================================================
FROM deps AS dev

WORKDIR /app

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# ==============================================================================
# ETAPA DE BUILD DE PRODUCCION
# ==============================================================================
FROM deps AS build

WORKDIR /app

# URL absoluta del backend inyectada en tiempo de build (Vite la incrusta).
# Ejemplo: --build-arg VITE_API_BASE_URL=https://tu-backend.onrender.com/api/v1
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY . .

RUN npm run build

# ==============================================================================
# ETAPA DE PRODUCCION: nginx sirviendo el bundle con fallback SPA
# ==============================================================================
FROM nginx:1.27-alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
