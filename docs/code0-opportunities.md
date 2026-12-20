# Code0 Opportunities

Suggested tasks for Dhanush to run using the Code0 extension:

| # | File | Task Type | Why It Is Worth It |
| --- | --- | --- | --- |
| 1 | `server/src/middleware/errorHandler.js` | REVIEW | Verify every Mongoose/Zod error branch returns the exact `{ success: false, error: { code, message, details } }` contract and never leaks stack traces in production. |
| 2 | `server/src/services/incidentService.js` | EXPLAIN | Walk through `ALLOWED_TRANSITIONS` and `updateIncident` to be ready to explain how forward-only workflow rules and timeline updates work in an interview. |
| 3 | `server/src/services/dashboardService.js` | REFACTOR | Inspect the MongoDB aggregation pipelines and date-bucketing logic for clarity and potential edge cases (empty DB, timezone boundaries). |
| 4 | `client/src/pages/IncidentDetail.jsx` | TEST | Generate focused React Testing Library tests covering status advancement (`open -> investigating -> resolved`) and adding a timeline note. |
| 5 | `server/src/validators/serviceValidator.js` | REVIEW | Check URL validation edge cases, empty-string handling, and `.refine()` behavior on partial `PATCH` updates. |
| 6 | `scripts/generate-tokens.js` | DEBUG | Inspect which `design.json` keys are skipped or flattened and verify all generated CSS custom properties are valid for PostCSS/Tailwind. |
