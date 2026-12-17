# Game Hub

Real-time multiplayer party game platform (Codenames & Skribbl) built as a two-app monorepo: a NestJS 11 REST + Socket.IO backend (`api/`) and a Next.js 16 App Router frontend (`web/`).

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=flat-square&logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-6-DC382D?style=flat-square&logo=redis&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)

## Architecture

- **Backend (`api/`, default port `3000`)**: NestJS 11 application with global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) and CORS enabled.
  - **REST (`/auth/*`)**: Handles signup, login, JWT access/refresh rotation, Google OAuth, email/password OTP verification, logout, and `/auth/me`.
  - **WebSockets (`LobbiesGateway`)**: Socket.IO gateway allowing CORS from `http://localhost:3001` and `http://127.0.0.1:3001` with `credentials: true`. Room membership and host ownership are currently tracked in an in-memory `Map<string, RoomRecord>`.
  - **Infrastructure modules**: MongoDB (Mongoose), Redis, AWS S3 (`@aws-sdk/client-s3` + presigner), Nodemailer, `@nestjs/schedule`, and Stripe are wired through `src/config/configuration.ts`.
- **Frontend (`web/`, port `3001`)**: Next.js 16 App Router + Tailwind CSS v4 + `react-hook-form` + `zod` + `ky` + `socket.io-client`.
  - Route groups: `(auth)`, `(platform)`, `room/`, and `api/`.
  - `src/proxy.ts` handles request/auth proxying; `src/features/socket/socket-provider.tsx` manages the client Socket.IO lifecycle.
  - `src/features/games/registry.tsx` defines `GAME_CATALOG` (`skribbl`: 2-12 players at `/room/[roomCode]/skribbl`, `codenames`: 4-10 players at `/room/[roomCode]/codenames`).

## API & Socket Surface

- **Auth (`api/src/modules/auth/auth.controller.ts`)**:
  - `POST /auth/signup`, `POST /auth/login`, `POST /auth/google`, `POST /auth/refresh-token`, `POST /auth/logout`, `GET /auth/me`
  - `GET /auth/confirm-email`, `POST /auth/verify-email`, `POST /auth/resend-email-otp`
  - `POST /auth/forgot-password`, `POST /auth/verify-password-otp`, `POST /auth/reset-password`, `POST /auth/resend-password-otp`
- **Lobby Socket Events (`api/src/modules/lobbies/lobbies.gateway.ts`)**:
  - `room:join` (`{ roomCode, userName, isHost? }`) — normalizes `roomCode` to uppercase, assigns first/matching socket as host, broadcasts room updates.
  - `game:start` (`{ roomCode, gameId }`) — host-only guard; emits `error` if non-host attempts to start.

## Structure

```text
├── api/
│   └── src/
│       ├── common/        # Constants, decorators, enums, Mongoose models, S3/security services
│       ├── config/        # configuration.ts env mapping
│       ├── modules/       # auth, games, lobbies (gateway), security
│       └── main.ts        # Nest bootstrap + global ValidationPipe
└── web/
    └── src/
        ├── app/           # (auth), (platform), room/, api/ routes
        ├── components/    # Shared layout & UI
        ├── features/      # auth, games (codenames, skribbl, registry), room, socket
        ├── lib/           # HTTP & helper utilities
        └── proxy.ts       # Next.js proxy / middleware
```

## Environment & Run

Backend (`api/.env`, keys read by `src/config/configuration.ts`):
```env
PORT=3000
BACKEND_API_URL=
MONGODB_URI=
MONGODB_LOCAL_URI=
SALT=12
ENCRYPTION_KEY=
JWT_USER_ACCESS_SECRET=
JWT_USER_REFRESH_SECRET=
JWT_ADMIN_ACCESS_SECRET=
JWT_ADMIN_REFRESH_SECRET=
GOOGLE_CLIENT_ID=
EMAIL_USER=
EMAIL_PASS=
REDIS_URL=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_NAME=
APPLICATION_NAME=
STRIPE_SECRET_KEY=
```

Frontend (`web/.env.local`):
```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

```bash
# Terminal 1 — API (port 3000)
cd api && npm install && npm run start:dev

# Terminal 2 — Web (port 3001)
cd web && npm install && npm run dev
```
