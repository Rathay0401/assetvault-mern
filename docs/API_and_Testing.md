# REST API and verification

Base URL: `http://localhost:5000/api/assets`. Health endpoint: `GET /api/health`.

| Method | Relative path | Purpose |
|---|---|---|
| GET | / | List assets |
| POST | / | Register asset |
| GET | /stats | Dashboard aggregates |
| GET | /activity | Global activity |
| GET | /:id | Retrieve asset |
| PATCH | /:id | Edit metadata |
| DELETE | /:id | Delete available asset |
| GET | /:id/history | Individual history |
| PATCH | /:id/allocate | Allocate asset |
| PATCH | /:id/return | Return asset |
| PATCH | /:id/maintenance/start | Start maintenance |
| PATCH | /:id/maintenance/complete | Complete maintenance |
| PATCH | /:id/retire | Retire asset |

Create example (JSON): `{"assetTag":"AV-EXAMPLE","name":"Example laptop","category":"Laptop","purchaseCost":50000}`. Allocation body: `{"assignedTo":"Example employee"}`. Use actual MongoDB document ID in path. Do not create example records in the final demonstration database unless needed.

Inventory query parameters: search, status, category, condition, department, page, limit, sortBy, sortOrder. Sort fields: createdAt, updatedAt, name, assetTag, category, status, purchaseCost, purchaseDate. Activity query parameters: search, action, page, limit. Successful responses include success and data where applicable; collection responses include pagination. Create returns 201; normal successful retrieval/update/delete returns 200. Validation failures return 400, missing assets 404, invalid transitions or deletion conflicts 409.

## Recorded verification
| Scenario | Observed result |
|---|---|
| Backend automated suite | 123 passed, 0 failed, 0 skipped, 0 cancelled |
| Frontend ESLint | Passed |
| Vite production build | Passed; route splitting removed earlier large-chunk warning |
| Asset registration and edit | Lenovo AV-1001 created and purchase cost corrected to 67,500 |
| Lifecycle | Allocate, return, maintenance start/complete and retire verified |
| Invalid retired transition | Rejected with 409 |
| Delete cancellation and confirmation | Cancellation preserved record; confirmed deletion removed temporary available asset |
| Persistence | Two retired records, total purchase cost 135,500, verified via stats API |
| Global activity | 15 events across two assets observed |
| Responsive interface | Dashboard, navigation, inventory, form and activity checked at 400px viewport |
| Local preview CORS | Origins 5173 and 4173 accepted; unlisted origin received no allow-origin header |
| Credential rotation | Backend reconnected and stats preserved |

Test files: assetModel.test.js, constants.test.js, assetLifecycle.test.js, requestValidation.test.js, apiIntegration.test.js. Integration tests use a unique temporary database and guard cleanup by database name. Evidence is from recorded development runs, not a fresh test run performed while writing this document.

## Reproduction
Use PowerShell `Invoke-RestMethod -Uri "http://localhost:5000/api/assets/stats" | ConvertTo-Json -Depth 10`. Run backend `npm.cmd test`, frontend `npm.cmd run lint` and `npm.cmd run build` from their respective directories. Do not expose credentials in evidence. No Postman run is claimed here.
