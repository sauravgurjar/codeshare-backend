# CodeShare Backend

Real-time backend for a collaborative code sharing platform using Node.js, Express, MongoDB, and Socket.IO.

## Setup

- Copy env: `cp .env.example .env`
- Install: `npm i`
- Run dev: `npm run dev`

## API

Base URL: `/api`

- Auth: `/api/auth/*`
- Snippets: `/api/snippets/*`
- Users: `/api/users/*`

## Realtime (Socket.IO)

- Connect with `auth: { token }`
- Events: `join-snippet`, `leave-snippet`, `code-change`, `cursor-change`, `typing`

## Docker (optional)

- Start MongoDB: `docker compose up -d`

## Production notes

- PM2: `pm2 start ecosystem.config.cjs --env production`
- Nginx: proxy `/socket.io` and `/api` to the Node port, and enable WebSocket upgrades.

## Postman

- Collection: `postman/CodeShare.postman_collection.json`
- Environment: `postman/CodeShare.postman_environment.json`
