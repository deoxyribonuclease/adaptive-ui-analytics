# Backend API

REST API and Server-Sent Events (SSE) server for session tracking, behavioral telemetry storage, researcher analytics, and live adaptation control.

## Stack

- Node.js, Express 4
- Sequelize 6, SQLite 3 (`data/research.db`)
- JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `uuid`
- `cors`, `dotenv`, `express-validator`

## Structure

- `config.js` — environment-backed port and JWT configuration
- `db.js` — Sequelize SQLite connection with `SQLITE_BUSY` retries
- `server.js` — Express app setup, CORS (`localhost:5173`, `localhost:5174`), model sync, and route mounting
- `models/` — `User`, `ResearchSession`, `UIAdaptation`, `TelemetryEvent`, `UXMetrics`, `associations`
- `middlewares/` — JWT role verification (`authMiddleware`) and anonymous `X-Session-Token` validation (`sessionMiddleware`)
- `services/` — business logic for auth, sessions, and telemetry persistence
- `controllers/` & `routes/` — HTTP handlers and route definitions

## Main Endpoints

- `/api/auth` — `POST /register`, `POST /login`, `GET /me`
- `/api/sessions` — `POST /start`, `PATCH /:token/end`, `GET /` (researcher), `GET /:id` (researcher)
- `/api/telemetry` — `POST /event`, `POST /metrics`, `POST /adaptation`, `POST /batch`
- `/api/research` — `GET /adaptation-config`, `POST /adaptation-config`, `GET /adaptation-stream` (SSE), `GET /stats`, `GET /export/:id`, `GET /export/csv`, `GET /export-all`, `PATCH /sessions/:id/respondent`, `PATCH /sessions/:id/terminate`, `DELETE /sessions/:id`

## Setup & Commands

```bash
cp ../.env.example .env   # Configure PORT, SECRET, ENCRYPTION_SECRET, NODE_ENV
npm run dev               # Start with nodemon on http://localhost:3001
npm start                 # Start with node
```

The SQLite database is created automatically at `data/research.db` and is ignored by Git.
