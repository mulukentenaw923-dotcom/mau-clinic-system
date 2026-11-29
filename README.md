# MAU Clinic Management System

A responsive clinic management application for Mekdela Amba University. The web client uses React, Vite, Tailwind CSS, and React Router; the REST API uses Express, Mongoose, MongoDB Atlas, JWT, and bcrypt.

## Project structure

- `src/` — React frontend
- `public/` — static assets
- `backend/src/` — Express API and Mongoose models

## Prerequisites

- Node.js 20+
- A MongoDB Atlas cluster and a database user

## Frontend

```bash
npm install
npm run dev
```

The frontend runs at http://localhost:5173. Vite proxies `/api` requests to the local API on port 5001.

### Local clinic workspace demo

The current frontend sign-in and all 11 clinic dashboards run locally in the browser; this demo flow does not call `/api` and does not require the backend or MongoDB. Sign in with `mulu@gmail.com` (or `mulu`) and `12345678`. `.env.local` can override these demo credentials.

Accounts, the demo session, and synthetic clinic records use browser `localStorage` with an in-memory fallback. If browser storage is restricted, the workspace remains usable for the current page session, but changes will not survive a reload. This is a demonstration only, not production authentication or secure medical-record storage. Do not enter real patient information.

The workspace includes System Admin, Clinic Director, Patient Registration, Appointments & Triage, Doctor Consultation, Nursing & Observation, Laboratory & Diagnostics, Pharmacy & Dispensing, Emergency & Urgent Care, Medical Records, and Student & Staff Portal dashboards.

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The API runs at http://localhost:5001.

You can also start the API from the project root with `npm start`; it runs the existing backend API and its authentication routes.

### Configuration

Use a dedicated Atlas database user with least privilege, restrict cluster network access, and use TLS. The application does not create seed patient records.

## Useful scripts

```bash
npm run build
cd backend && npm run db:setup
```

See [docs/PROJECT_PROPOSAL.md](docs/PROJECT_PROPOSAL.md), [docs/SRS.md](docs/SRS.md), and [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) for scope, requirements, data model, and API contracts. Do not enter real patient information until security, privacy, backups, retention, and operational procedures are approved for MAU.
