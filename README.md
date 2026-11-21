# NeuroFit — Adaptive UI Analytics

Monorepo for an adaptive workout web application with non-invasive behavioral telemetry, real-time UI adaptation, and a researcher analytics dashboard.

## Tech Stack

- **Client (`apps/adaptive-module`):** React 18, Vite 5, Redux Toolkit, Redux Persist, Tailwind CSS, `@dnd-kit`, `react-muscle-highlighter`, Axios
- **Admin Dashboard (`apps/admin-dashboard`):** React 18, Vite 5, Redux Toolkit, React Router 6, Recharts, Axios
- **Backend (`backend`):** Node.js, Express 4, Sequelize 6, SQLite 3, JWT, bcryptjs, Server-Sent Events (SSE)

## Structure

```text
├── apps/
│   ├── adaptive-module/   # Adaptive workout client (port 5173)
│   └── admin-dashboard/   # Researcher analytics console (port 5174)
├── backend/               # REST API, SSE stream & SQLite storage (port 3001)
├── .env.example
└── package.json           # npm workspaces scripts
```

## Getting Started

1. Install dependencies (per package or via workspaces):

   ```bash
   npm install
   ```

2. Create the backend environment file:

   ```bash
   cp .env.example backend/.env
   ```

   Set your own values for `SECRET` and `ENCRYPTION_SECRET` in `backend/.env`.

3. Run each service in a separate terminal:

   ```bash
   npm run dev:backend   # http://localhost:3001
   npm run dev:client    # http://localhost:5173
   npm run dev:admin     # http://localhost:5174
   ```

## Tests & Builds

```bash
npm test              # Unit tests for adaptabilityEngine.js
npm run bench         # Tick latency benchmark
npm run lint          # ESLint check for adaptive-module
npm run build         # Production builds for client and admin dashboard
```
