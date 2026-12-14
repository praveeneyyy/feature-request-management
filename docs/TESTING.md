# Testing Guide — FeatureFlow

## Automated Tests

### Backend Integration Tests (`Vitest` + `Supertest`)
Uses an isolated MongoDB test database (`mongodb://127.0.0.1:27017/featureflow_test`), verifying:
- Health check, registration, login, expired JWT, logout, and ADMIN self-registration prevention.
- Global NFKC/whitespace/case-insensitive duplicate-title rejection (`409 DUPLICATE_TITLE`) and concurrent `Promise.all` submissions.
- Ownership checks, ObjectId validation, RBAC, controlled status transitions, visibility, remarks, and stats aggregation.
- Origin & CSRF protection.

Run: `npm test --prefix backend`

### Frontend Tests (`Vitest` + `React Testing Library`)
Verifies login/register validation, protected route redirects, role-based access control, duplicate-title form error retention, dashboard empty states, and admin status confirmation dialogs.

Run: `npm test --prefix frontend`

### Full Test Suite
Run from root: `npm test`
