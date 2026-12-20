# NexOps Walkthrough

A plain-English guide to how NexOps is put together, plus 10 likely interview questions and answers.

## Major Components
- **`server/src/app.js` & `server/src/server.js`**: Separated so Supertest can import the Express app directly in tests without opening a TCP port.
- **`server/src/middleware/validate.js`**: Runs Zod schemas against `req.body`, `req.query`, or `req.params` before controllers execute, returning HTTP `400` with field-level details on failure.
- **`server/src/middleware/errorHandler.js`**: Normalizes Zod/Mongoose validation errors (`400`), bad ObjectIds (`400`), duplicate keys (`409`), not found (`404`), and unexpected errors (`500`, hiding stack traces in production).
- **`server/src/services/incidentService.js`**: Owns the forward-only state machine (`open -> investigating -> resolved`) and automatically sets `resolvedAt` and appends timeline entries.
- **`server/src/services/dashboardService.js`**: Uses MongoDB aggregation pipelines to compute deployment time series, outcome counts, open incidents by severity, MTTR trend, and platform health percentage.
- **`scripts/generate-tokens.js`**: Reads `design.json` and emits CSS variables to `client/src/styles/tokens.css`, keeping styling consistent across Tailwind and Recharts.
- **`client/src/components/layout/AppShell.jsx`**: Responsive layout with a fixed desktop sidebar, mobile drawer, and sticky topbar.

## 10 Likely Interview Questions & Answers
1. **Why separate `app.js` from `server.js`?**
   So integration tests (Supertest) can import `app` directly with `mongodb-memory-server` without binding a real port.
2. **Why validate with Zod when Mongoose already has schemas?**
   Zod rejects bad inputs at the HTTP boundary (including query params and ObjectIds) with clean field-level `400` errors before hitting MongoDB.
3. **How do you prevent deleting a service that has active incidents?**
   `serviceService.deleteService` checks `Incident.countDocuments({ service: id, status: { $in: ['open', 'investigating'] } })` and throws a `409 Conflict` if greater than zero.
4. **How is the incident status workflow enforced?**
   An explicit `ALLOWED_TRANSITIONS` map only allows `open -> investigating` and `investigating -> resolved`; anything else throws `409 INVALID_STATUS_TRANSITION`.
5. **How does the API handle duplicate service names?**
   MongoDB enforces a `unique` index on `Service.name`; Mongoose throws error code `11000`, which `errorHandler.js` translates to HTTP `409`.
6. **How is MTTR calculated?**
   For every incident resolved in the selected range, we compute `(resolvedAt - createdAt)` in hours and average it per day.
7. **Why use `mongodb-memory-server` in tests?**
   Tests run fast, offline, and in complete isolation without mutating a shared dev or Atlas database.
8. **How are design tokens kept in sync between `design.json` and the UI?**
   `npm run tokens` flattens `design.json` into CSS custom properties in `tokens.css`, and `tailwind.config.js` maps utility classes to those variables.
9. **Why is there no authentication?**
   It was explicitly scoped out to focus on core CRUD, validation, workflow rules, dashboard aggregations, tests, and DevOps setup.
10. **What would you add next for production?**
    JWT/OIDC auth with RBAC, structured logging (e.g. Pino), request tracing IDs, server-side pagination UI controls, and `eslint-plugin-react`.
