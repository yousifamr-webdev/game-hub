# Game Hub

Real-time multiplayer party game platform featuring Codenames and Skribbl, built with NestJS, Socket.IO, and Next.js.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=flat-square&logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-6-DC382D?style=flat-square&logo=redis&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)

## Features

- Real-time game lobbies and room state synchronization via Socket.IO
- Pluggable game registry supporting **Codenames** and **Skribbl**
- JWT + Google OAuth authentication, Redis caching/state, S3 media support, and Stripe integration

## Structure

```text
├── api/               # NestJS 11 backend (REST + WebSockets)
│   └── src/
│       ├── common/    # Decorators, enums, models, S3/security services
│       ├── config/    # App configuration
│       └── modules/   # auth, games, lobbies, security
└── web/               # Next.js 16 frontend (port 3001)
    └── src/
        ├── app/       # (auth), (platform), room, api routes
        ├── features/  # auth, games (codenames, skribbl), room, socket
        └── lib/       # API clients & utilities
```

## Setup

Run the backend and frontend in separate terminals:

```bash
# Backend (api/)
cd api && npm install && npm run start:dev

# Frontend (web/, runs on http://localhost:3001)
cd web && npm install && npm run dev
```
