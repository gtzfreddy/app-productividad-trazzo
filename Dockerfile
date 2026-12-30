FROM node:22-alpine

WORKDIR /app

# Instalar dependencias primero para aprovechar caché de capas Docker
COPY package.json package-lock.json ./
RUN npm ci && npm cache clean --force

# Copiar código fuente del proyecto
COPY . .

EXPOSE 8081

CMD ["npx", "expo", "start", "--lan", "--port", "8081"]
