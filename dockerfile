FROM node:20-alpine AS builder

WORKDIR /app

COPY frontend .

RUN npm install && npm run build

FROM nginx:alpine

# Copy nginx config
COPY frontend/nginx.conf /etc/nginx/nginx.conf

# Copy built React app to nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Copy proxy.js and dependencies
COPY frontend/proxy.js /app/proxy.js
COPY frontend/package*.json /app/

WORKDIR /app

RUN npm install --production

EXPOSE 80

# Use a startup script to run both nginx and proxy
RUN echo '#!/bin/sh\nnode /app/proxy.js &\nnginx -g "daemon off;"' > /start.sh && chmod +x /start.sh

ENTRYPOINT ["/start.sh"]