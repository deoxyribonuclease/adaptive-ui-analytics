# Adaptive Module (Client)

Workout web application with non-invasive behavioral telemetry and real-time UI adaptation.

## Stack

- React 18, Vite 5
- Redux Toolkit, Redux Persist
- Tailwind CSS, `lucide-react`
- `@dnd-kit/core`, `@dnd-kit/sortable`
- `react-muscle-highlighter`, Axios

## Key Modules

- `src/utils/adaptabilityEngine.js` — pure math core for cognitive load, path efficiency, UX score, reward, focus hierarchy, elasticity, and pattern detection
- `src/hooks/useTelemetry.js` — background mouse, click, and keystroke telemetry collection
- `src/hooks/useMBRLAgent.js` — 500 ms adaptation loop with stability buffer, pause guard, calibration, and SSE config sync
- `src/hooks/useAdaptiveUI.js` — selector hook exposing current adaptation state to UI components
- `src/hooks/useSession.js` — research session lifecycle against the backend API
- `src/store/` — Redux slices (`appSlice`, `runtimeSlice`, `themeSlice`) and selector hooks
- `src/components/` — `MuscleMap`, `RoutineBuilder`, `AdaptiveWorkoutForm`, `WorkoutHistory`, `ObserverDrawer`, `ResearchPanel`, `HeatmapOverlay`, `ThemeSwitcher`
- `scripts/` — exercise video mapping and layout helper scripts
- `tests/` — unit tests (`node:test`) and tick latency benchmark

## Commands

Run from this directory (or via workspace scripts in the root `package.json`):

```bash
npm run dev       # Start Vite dev server on http://localhost:5173
npm run build     # Production build to dist/
npm run lint      # Run ESLint
npm test          # Run adaptabilityEngine unit tests with coverage
npm run bench     # Run math engine tick latency benchmark
```
