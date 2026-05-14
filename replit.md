# Vault — Enterprise DMS

A Flutter web + Express/PostgreSQL enterprise document management system with dashboards, file management, folder hierarchy, approval workflows, and activity feeds.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000 internally, 8080 exposed)
- `pnpm --filter @workspace/flutter-app run dev` — run Flutter web via proxy (port 20523 public → 20524 Flutter dev server)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Flutter 3.32 / Dart 3.8** — web frontend at `/flutter-app/`
- API: Express 5 at `/api/`
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/flutter-app/` — Flutter web app (all UI)
  - `lib/main.dart` — app entry, 5-tab bottom nav shell
  - `lib/screens/` — dashboard, files, folders, approvals, search
  - `lib/models/models.dart` — all Dart data models
  - `lib/services/api_service.dart` — HTTP client calling `/api/*`
  - `lib/theme/app_theme.dart` — dark theme colors + ThemeData
  - `proxy.mjs` — Node.js reverse proxy (port 20523 → 20524)
- `artifacts/api-server/` — Express 5 REST API
- `lib/api-spec/openapi.yaml` — single source of truth for API contract

## Architecture decisions

- **Flutter web over Expo** — user explicitly requested Flutter after Expo's web renderer crashed. Flutter produces a compiled web artifact with no JS framework overhead.
- **Proxy pattern** — Flutter dev server (`flutter run -d web-server`) serves at the full base path (`/flutter-app/`). A Node.js proxy on port 20523 transparently forwards to the Flutter dev server on port 20524 so the Replit path-routing proxy works correctly.
- **HTML base href** — `web/index.html` hardcodes `<base href="/flutter-app/">` so Flutter's asset resolution works through the Replit proxy.
- **CanvasKit renderer** — Flutter 3.32 removed the HTML renderer; CanvasKit (WebGL) is the only option. Works in all modern browsers.
- **Relative API URLs** — Flutter calls `/api/*` directly (e.g. `Uri.parse('/api/dashboard/stats')`). The Replit shared proxy routes these to the API server on port 8080.

## Product

Dashboard with live stats (files, approvals, folders, storage), file list with search + status filters, folder browser, approval request tracker with tabs (pending / completed), and full-text search across files and folders — all wired to real PostgreSQL data via the Express API.

## User preferences

- Dark enterprise theme: background `#0a0f1e`, card `#111827`, primary `#1d6bf3`
- Flutter web (not React, not Expo) for the main UI

## Gotchas

- `flutter run -d web-server` serves at `/flutter-app/` on its internal port (not `/`). Do NOT strip the prefix in the proxy.
- `--web-base-href` and `--web-renderer` flags were removed in Flutter 3.32.
- The Replit screenshot tool lacks WebGL, so screenshots show a blank white screen — the app renders correctly in a real browser.
- Always run `pnpm --filter @workspace/api-spec run codegen` after editing `openapi.yaml`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
