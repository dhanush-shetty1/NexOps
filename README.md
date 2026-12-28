# NexOps

![CI](https://github.com/dhanush-shetty1/NexOps/actions/workflows/ci.yml/badge.svg)

## 1. Names & Description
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
The code was scaffolded slot by slot with Antigravity (Google's AI IDE). Code0 was used afterwards to explain, review and debug specific files, as documented in [docs/code0-log.md](docs/code0-log.md), and I independently verified each Code0 claim myself.

## 9. Code0 Tasks
- **Slot 1 — EXPLAIN (`scripts/generate-tokens.js`)**: Verified input/output path resolution, missing-`tokens` throw check (`design.json is missing a top-level "tokens" object.`), nested key conversion, skipped values, and a controlled `#07060D` → `#FF00AA` → `#07060D` regeneration test. Outcome: confirmed token generation works as designed and corrected an initial assumption about missing tokens.
- **Slot 2 — REVIEW (`server/src/middleware/errorHandler.js`)**: Independently verified `GET /api/v1/services/not-an-id` returned `400` and `POST /api/v1/services` with duplicate name `billing-worker` returned `409`, and answered the duplicate-key quiz question (`11000` → `409`) correctly. Outcome: read-only review complete; understood error mappings and identified Zod and unknown-error handling limitations.
- **Slot 3 — DEBUG (`server/src/services/incidentService.js`)**: Verification: edge-case results from an Antigravity read-only run against the local server (not re-run by me) — skip `open -> resolved` (`409`), repeat status (`200` no-op, timeline unchanged), reopen resolved (`409`), unknown status (`400`), empty note (`400`), 5000-char note (`400`), resolve twice (`200`, `resolvedAt` and timeline unchanged). Outcome: read-only, no bug found; untested cases noted (direct service calls with `status` `''` or `null`, and exact 1,000 / 1,001-char note boundaries).
