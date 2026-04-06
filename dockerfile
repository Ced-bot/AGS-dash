FROM node:20-alpine

WORKDIR /app

COPY frontend/package*.json ./

RUN npm install

COPY frontend .

RUN npm run build

EXPOSE 3000
EXPOSE 5000

CMD ["node", "server.js"]