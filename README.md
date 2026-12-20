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
- **No authentication / RBAC**: Intentional documented limitation for the take-home scope.
- **Transitive npm audit warnings**: Some pinned dev/chart dependencies (`eslint@8`, `recharts@2`) report upstream audit advisories.
- **Client lint**: Uses ESLint 8 without `eslint-plugin-react`, so JSX-specific rules are not yet enabled.

## 7. Screenshots
_Placeholders — add screenshots of Dashboard, Services, Deployments, Incidents, and IncidentDetail after running locally._

## 8. AI Development Experience
TO BE FILLED BY DHANUSH WITH REAL CODE0 ENTRIES

## 9. Code0 Tasks
TO BE FILLED BY DHANUSH WITH REAL CODE0 ENTRIES
