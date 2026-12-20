# NexOps

![CI](https://github.com/dhanush-shetty1/NexOps/actions/workflows/ci.yml/badge.svg)

## 1. Name & Description
**NexOps** is a MERN deployment and incident tracker for DevOps teams. It tracks microservices, deployment history, and incident lifecycles with a live operational dashboard.

## 2. Features
- **Services registry**: Create, filter, search, and delete services (deletion is blocked with HTTP `409` while unresolved incidents exist).
- **Deployments log**: Record versioned releases per service with environment, status (`success`, `failed`, `rolled_back`), and notes.
- **Incident workflow**: Strict forward-only transitions (`open -> investigating -> resolved`), automatic `resolvedAt` timestamp, and append-only timeline notes.
- **Dashboard & charts**: Summary KPIs, deployments over time (grouped bar), deployment outcomes (semi-donut), open incidents by severity, and MTTR trend (area chart).
- **Design token pipeline**: `scripts/generate-tokens.js` converts `design.json` into CSS custom properties (`client/src/styles/tokens.css`) mapped in Tailwind.

## 3. Technologies
- **Backend**: Node.js, Express 4, MongoDB, Mongoose 8, Zod, Helmet, CORS, express-rate-limit, Morgan.
- **Frontend**: React 18, Vite 6, React Router 6, Tailwind CSS 3, Recharts, lucide-react, react-hot-toast.
- **Testing**: Jest + Supertest + `mongodb-memory-server` (backend), Vitest + React Testing Library (frontend).
- **Tooling & DevOps**: ESLint 8, Prettier, Docker, Docker Compose, GitHub Actions CI.

## 4. Architecture
```
nexops/
├── design.json              # Single source of truth for design tokens
├── scripts/generate-tokens.js
├── server/src/
│   ├── config/db.js         # Mongoose connection helper
│   ├── models/              # Service, Deployment, Incident schemas
│   ├── validators/          # Zod schemas for body/query/params
│   ├── middleware/          # validate.js + central errorHandler.js
│   ├── services/            # Business logic & MongoDB aggregations
│   ├── controllers/         # Thin HTTP handlers
│   ├── routes/              # /api/v1/{health,services,deployments,incidents,dashboard}
│   ├── app.js               # Exported Express app (used by Supertest)
│   ├── server.js            # Bootstraps DB + HTTP listener
│   └── seed.js              # Realistic sample data
└── client/src/
    ├── components/{ui,layout,charts}/
    ├── pages/               # Dashboard, Services, Deployments, Incidents, IncidentDetail
    ├── services/api.js      # Fetch wrapper for /api/v1
    └── styles/tokens.css    # Generated from design.json
```

Backend request flow: `routes -> validate middleware (Zod) -> thin controllers -> services -> Mongoose models`.

## 5. Setup
```powershell
npm install
npm --prefix server install
npm --prefix client install
Copy-Item "server\.env.example" "server\.env"
# Edit server\.env with your MongoDB Atlas or local URI
```

### Environment Variables (`server/.env`)
| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Express server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/nexops` | MongoDB connection string |
| `NODE_ENV` | `development` | Environment (`development` / `production` / `test`) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |

## 6. How to Run
```powershell
# Generate CSS tokens from design.json
npm run tokens

# Seed sample data (after configuring server/.env)
npm --prefix server run seed

# Run server + client concurrently
npm run dev
```

Or with Docker Compose:
```powershell
docker compose up --build
```

### Running Tests & Lint
```powershell
npm --prefix server test
npm --prefix client test
npm run lint
npm run build
```

### API Reference (`/api/v1`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/services` | List services (`environment`, `status`, `search`) |
| `GET` | `/services/:id` | Get service by ID |
| `POST` | `/services` | Create service |
| `PATCH` | `/services/:id` | Update service |
| `DELETE` | `/services/:id` | Delete service (`409` if unresolved incidents exist) |
| `GET` | `/deployments` | List deployments (`service`, `status`, `environment`, `from`, `to`, `search`, `page`, `limit`) |
| `GET` | `/deployments/:id` | Get deployment by ID |
| `POST` | `/deployments` | Log deployment (verifies service exists) |
| `PATCH` | `/deployments/:id` | Update deployment |
| `DELETE` | `/deployments/:id` | Delete deployment |
| `GET` | `/incidents` | List incidents (`status`, `severity`, `service`, `search`, `page`, `limit`) |
| `GET` | `/incidents/:id` | Get incident (populated) |
| `POST` | `/incidents` | Open incident (creates initial timeline entry) |
| `PATCH` | `/incidents/:id` | Update incident (`open -> investigating -> resolved` only) |
| `POST` | `/incidents/:id/notes` | Append timeline note |
| `DELETE` | `/incidents/:id` | Delete incident |
| `GET` | `/dashboard/summary?range=7d\|30d\|90d` | Aggregated dashboard metrics and chart data |

### Known Limitations
- **Open API (no authentication / RBAC)**: All endpoints are currently unauthenticated as a documented take-home limitation.
- **Manual / seeded data only**: Records come from the seed script (`npm --prefix server run seed`) or manual forms; there are no live CI/CD webhooks yet.
- **Transitive npm audit warnings**: Some pinned dev/chart dependencies (`eslint@8`, `recharts@2`) report upstream audit advisories.

### Future Improvements
- **Authentication & RBAC**: API key or JWT auth with role-based access control.
- **CI/CD integration**: Pipelines automatically `POST` deployments to `/api/v1/deployments`.
- **Alert webhooks**: Inbound webhooks from monitoring tools to automatically create incidents.
- **Scheduled health checks**: Background probes updating service `healthy`/`degraded`/`down` status.
- **Real-time updates**: WebSocket or SSE push for live dashboard and incident timeline refreshes.

## 7. Screenshots
> Sample data shown below is loaded with `npm --prefix server run seed`. All seeded records are fictional demo data, and the app starts empty without seeding.

- **Dashboard (KPIs & top charts)**  
  ![NexOps dashboard with KPI cards and charts](docs/screenshots/dashboard.png)
- **Dashboard (MTTR, severity breakdown & recent activity)**  
  ![NexOps dashboard lower section with MTTR and recent incidents](docs/screenshots/dashboard-lower.png)
- **Services registry**  
  ![NexOps services page showing tracked microservices](docs/screenshots/services.png)
- **Deployments history**  
  ![NexOps deployments table with versions and statuses](docs/screenshots/deployments.png)
- **Incidents list**  
  ![NexOps incidents page with status tabs and badges](docs/screenshots/incidents.png)
- **Incident detail (status progression & timeline)**  
  ![NexOps incident detail page with stepper and timeline](docs/screenshots/incident-detail.png)
- **Form validation**  
  ![NexOps inline form validation example](docs/screenshots/form-validation.png)
- **Client test output (Vitest)**  
  ![NexOps client Vitest test suite passing](docs/screenshots/test-validation-client.png)
- **Server test output (Jest)**  
  ![NexOps server Jest integration test suite passing](docs/screenshots/test-validation-server.png)

## 8. AI Development Experience
NexOps was built in structured slots (scaffolding & token pipeline, Express core & CRUD, incident workflow & dashboard aggregations, integration tests, React UI & charts, frontend tests, Docker/CI/docs) with strict verification after each slot (`npm run lint`, Jest + Supertest + `mongodb-memory-server`, Vitest + RTL, and `npm run build`).

Key verified workflow highlights:
- Caught and fixed a client ESLint gap by adding `eslint-plugin-react` (`react/jsx-uses-vars`) so JSX imports pass `npm run lint` with 0 errors.
- Added a Vite dev proxy for `/api` in `client/vite.config.js` and switched `client/src/services/api.js` to `/api/v1` to eliminate cross-origin `"Failed to fetch"` errors during local dev.
- Verified `scripts/generate-tokens.js` against `design.json` directly: corrected an initial assumption about missing `tokens` by confirming lines 37–39 throw an explicit `Error` before writing any CSS file (documented in [docs/code0-log.md](docs/code0-log.md)).

## 9. Code0 Tasks
Verified local documentation is tracked in [docs/code0-log.md](docs/code0-log.md), and candidate Code0 extension tasks are listed in [docs/code0-opportunities.md](docs/code0-opportunities.md):

| Task | File | Status | Notes |
| --- | --- | --- | --- |
| Slot 1 Token Generator | `scripts/generate-tokens.js` | Locally verified (`docs/code0-log.md`) | Path resolution, missing-`tokens` throw check, controlled `#07060D` → `#FF00AA` → `#07060D` test, skipped values verified. |
| Incident Status Transitions | `server/src/services/incidentService.js` | Locally verified (Jest + live smoke tests) | Forward-only `open -> investigating -> resolved` enforced; `resolvedAt` and timeline notes verified. |
| Error Handler | `server/src/middleware/errorHandler.js` | Locally verified (Jest + live smoke tests) | `400`/`404`/`409`/`500` mapping with no stack traces in production. |
| Dashboard Summary | `server/src/services/dashboardService.js` | Locally verified (Jest + live Atlas data) | Matched seeded data (`6` services, `67%` health, `57.1%` 7d / `66.7%` 30d success rate, `2` open incidents). |

_Note: External Code0 extension runs and screenshots in `docs/screenshots/` are not fabricated and should be attached after manual capture._
