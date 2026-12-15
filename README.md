# FeatureFlow — Feature Request Management System (FSD-14)

FeatureFlow is an enterprise-grade, full-stack SaaS Feature Request Management System built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB. It enables product users to submit and track feature requests while giving administrators centralized governance, analytics, and controlled lifecycle management.

## Overview & Problem Statement

Product teams often struggle with scattered feedback, duplicate feature submissions, and lack of visibility into request status. FeatureFlow solves this with:
- **Global Duplicate Title Prevention**: Unicode NFKC, whitespace, and case-insensitive normalization backed by a MongoDB unique index (`normalizedTitle`).
- **Role-Based Access Control (RBAC)**: Strict `USER` and `ADMIN` separation enforced on both backend middleware and frontend routing.
- **Controlled Request Lifecycle**: Governed status transitions (`PENDING → UNDER_REVIEW → APPROVED → IN_PROGRESS → COMPLETED`, with rejection from `PENDING` or `UNDER_REVIEW`) and full `statusHistory` audit logging.

## Features

- **Public Landing Page**: Minimal SaaS overview, interactive-style queue preview, and workflow explanation.
- **JWT + HttpOnly Cookie Authentication**: Secure session persistence, CSRF double-submit + Origin validation, bcrypt password hashing, and rate limiting.
- **USER Workspace**: Personalized dashboard with real DB metrics and status chart, feature request submission with character counters and duplicate conflict handling, searchable/filterable/paginated request listing, and request detail timeline.
- **ADMIN Workspace**: Real-time MongoDB aggregation analytics (status distribution, 30-day trend, category distribution, recent submissions), global request management, status transition confirmation dialogs, visibility toggling (`VISIBLE`/`HIDDEN`), and administrator remarks.
- **Dark & Light Themes**: Semantic design tokens inspired by Linear, Vercel, and Stripe.

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Radix UI / shadcn-style primitives, React Router DOM, Axios, TanStack React Query, React Hook Form, Zod, Framer Motion, Lucide React, Sonner, Recharts.
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JSON Web Token, bcrypt, Zod, Helmet, CORS, Express Rate Limit, Cookie Parser, Morgan, dotenv.
- **Testing**: Vitest, Supertest, React Testing Library, jsdom.

## Architecture

```text
Browser (React + Vite)
   │  HTTPS / Credentials (HttpOnly JWT + ff_csrf cookie)
   ▼
Express API (/api/v1)
   ├── Security Middleware (Helmet, CORS, Rate Limiter, CSRF/Origin Guard)
   ├── Auth & Role Middleware (JWT Verify + Fresh DB User/Role Lookup)
   ├── Zod Validation Middleware
   ├── Controllers ──► Services ──► Mongoose Models ──► MongoDB
   └── Centralized Error Handler (409 DUPLICATE_TITLE, 403, 401, 400, 500)
```

## Folder Structure

```text
feature-request-management-system/
├── frontend/          # React + Vite SPA
├── backend/           # Express + Mongoose API
├── docs/              # PRD, DESIGN, ARCHITECTURE, API, DATABASE, TESTING
├── postman/           # Importable Postman collection & local environment
├── package.json       # Root scripts with concurrently
└── README.md
```

## Roles & Permissions

- **USER**: Register (always defaults to `USER`), log in, submit feature requests, view/search/filter own requests, view request details and admin remarks, view profile, log out.
- **ADMIN**: Seeded via `scripts/seedAdmin.js` (never via public registration), view all requests and submitter info, transition statuses, toggle visibility (`VISIBLE`/`HIDDEN`), edit remarks, view real-time analytics.

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Service health check |
| POST | `/auth/register` | Public | Register a new USER |
| POST | `/auth/login` | Public | Authenticate and set cookies |
| POST | `/auth/logout` | Authenticated | Clear auth cookies |
| GET | `/auth/me` | Authenticated | Get current user |
| POST | `/requests` | USER | Submit a feature request |
| GET | `/requests/my` | USER | List own requests + summary |
| GET | `/requests/:id` | Owner or ADMIN | View request details |
| GET | `/admin/requests` | ADMIN | List all requests |
| GET | `/admin/requests/:id` | ADMIN | View any request details |
| PATCH | `/admin/requests/:id/status` | ADMIN | Transition request status |
| PATCH | `/admin/requests/:id/visibility` | ADMIN | Toggle VISIBLE / HIDDEN |
| PATCH | `/admin/requests/:id/remarks` | ADMIN | Update admin remarks |
| GET | `/admin/stats` | ADMIN | Aggregation dashboard stats |

## Environment Setup

1. Copy `backend/.env.example` to `backend/.env` and configure:
   - `MONGODB_URI` (e.g. `mongodb://127.0.0.1:27017/featureflow`)
   - `JWT_SECRET` (strong random 64-byte hex string)
   - `CLIENT_URL` (`http://localhost:5173`)
   - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
2. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000/api/v1`.

## Local Installation & Running

```bash
npm install
npm run setup
npm run seed:admin
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health: `http://localhost:5000/health`

## Testing

```bash
# Run all backend & frontend tests
npm test

# Backend integration tests (uses isolated featureflow_test DB)
npm test --prefix backend

# Frontend unit/component tests
npm test --prefix frontend
```

## Postman Testing

Import `postman/FeatureFlow.postman_collection.json` and `postman/Local.postman_environment.json`. Set `userPassword` and `adminPassword` in Postman runtime variables, then run the collection runner.

## Deployment

- **Frontend (Vercel)**: Root directory `frontend`, build command `npm run build`, output `dist`, SPA rewrites configured in `frontend/vercel.json`.
- **Backend (Render)**: Root directory `backend`, build `npm ci`, start `npm start`, configure env vars and `/health` check.
- **Database (MongoDB Atlas)**: Provision cluster, least-privilege DB user, and IP allowlist. Note that cross-origin HttpOnly cookies require `NODE_ENV=production` (`Secure`, `SameSite=None`) and matching `CLIENT_URL`, or a same-site reverse proxy if third-party cookies are blocked by browsers.
"# feature-request-management" 


## Maintenance and deployment status

Frontend and backend remain separate under `frontend/` and `backend/`. Use their documented environment variables, MongoDB configuration and the included `postman/` collections; review `AUDIT.md` and `CHANGELOG.md` for historical verification. No connected Vercel/Render deployment was found. Do not treat historical reports as current end-to-end test results.
