# AssetVault — IT Asset Management

AssetVault is a MERN application for managing organizational IT equipment from registration through allocation, maintenance and retirement. It replaces scattered inventory records with a searchable inventory, lifecycle rules and a dashboard.

## Features
- Register, view, edit and delete eligible assets.
- Allocate and return equipment; start and complete maintenance; retire assets permanently.
- Search, filter, sort and paginate inventory and activity history.
- Dashboard counts, purchase-cost totals and category/condition breakdowns.
- Responsive React interface, request validation and centralized API error handling.

## Technology and architecture
React 19, Vite 8, Tailwind CSS 4, React Router, Axios and Recharts; Node.js, Express 5, Mongoose 9, MongoDB Atlas, Express Validator and Helmet. Node's test runner provides automated backend tests.

```mermaid
flowchart LR
  U[Browser / React] -->|Axios HTTP JSON| R[Express routes]
  R --> V[Validation middleware]
  V --> C[Controllers]
  C --> M[Mongoose model]
  M --> D[(MongoDB Atlas)]
  C -->|JSON response| U
```

## Repository layout
```
backend/   config, controllers, middleware, models, routes, tests, utils
frontend/  React pages, components, services and Vite configuration
docs/      Technical design, API/testing and development notes
screenshots/  Selected demonstration evidence
```

## Local setup (Windows PowerShell)
Use Node.js 26 and npm 11 (the development environment), Git and a MongoDB Atlas database. Configure an Atlas database user and allow your current IP in Atlas network access. Clone the repository and open it in VS Code.

```powershell
git clone https://github.com/Rathay0401/assetvault-mern.git
cd assetvault-mern
cd backend
npm.cmd ci
Copy-Item .env.example .env
```
Edit `backend/.env` locally. Replace the URI placeholder with your own connection string; URL-encode reserved password characters. Never commit this file.

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173,http://localhost:4173
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/assetvault
```

Start the backend with `npm.cmd run dev`. In a separate terminal at the repository root:

```powershell
cd frontend
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```
Set `VITE_API_BASE_URL=http://localhost:5000/api` in the frontend environment file if needed. Open http://localhost:5173. Backend health: http://localhost:5000/api/health.

## Verification
From `backend/`, run `npm.cmd test` after configuring database access. Integration tests use isolated temporary databases; use a dedicated test database account/cluster with suitable permissions. From `frontend/`, run `npm.cmd run lint` and `npm.cmd run build`. Use `npm.cmd run preview` for local production-build preview (port 4173).

Recorded development results: 123 backend tests passed; frontend lint and production build passed. Manual lifecycle, deletion, persistence and responsive checks were completed. See [API and testing](docs/API_and_Testing.md).

## Technical documentation
- [Architecture, database and algorithms](docs/Technical_Design.md)
- [API reference and testing](docs/API_and_Testing.md)
- [Development workflow and deployment](docs/Development_and_Deployment.md)

## Demonstration
Add selected, credential-free screenshots to `screenshots/` before submission: dashboard, inventory, registration, lifecycle details, activity history and test results. Update this section with relative image links once the files are copied.

## AI development experience
Code0 was used during development; see [development notes](docs/Development_and_Deployment.md) for the evidence checklist. Complete the three to five activity records with actual prompts, assistance, independent verification and outcomes before submission. Manual implementation and other AI assistance must not be attributed to Code0.

## Limitations
This is a local assessment application, not an authenticated production service. It has no user authentication or role-based access control. Activity history is embedded in asset documents and is removed when an asset is hard-deleted. Dashboard value is total recorded purchase cost, not depreciated market value. Public source hosting does not imply public API deployment.
