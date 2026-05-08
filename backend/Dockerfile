FROM node:18-bullseye-slim
WORKDIR /app/backend
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
