# Admin Dashboard

Researcher console for monitoring experimental sessions, analyzing UX metrics, exporting datasets, and controlling live adaptation settings.

## Stack

- React 18, Vite 5
- Redux Toolkit
- React Router 6
- Recharts, `lucide-react`, Axios

## Pages

- `LoginPage` — JWT authentication for researcher accounts
- `SessionsPage` — sessions list with summary metrics, mode/theme comparisons, and CSV/JSON export
- `SessionDetailPage` — per-session telemetry timeline, UX charts, adaptations log, rename/terminate/delete actions
- `ChartsPage` — comparative report charts across adaptation modes and themes
- `AdaptationControlPage` — real-time toggles for `focus`, `scale`, `highlight`, and `sort` synced via Server-Sent Events (SSE)

## Key Modules

- `src/api/researchApi.js` — authenticated Axios client targeting `http://localhost:3001/api`
- `src/components/` — `StatsCard`, `ModeComparisonBar`, `ThemeComparisonBar`, `UXMetricsChart`, `EventTimeline`
- `src/store/` — Redux auth state (`authSlice`)

## Commands

Run from this directory (or via workspace scripts in the root `package.json`):

```bash
npm run dev       # Start Vite dev server on http://localhost:5174
npm run build     # Production build to dist/
npm run preview   # Preview production build
```
