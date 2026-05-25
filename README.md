# Data Wow Assignment

Concert ticket reservation app with a NestJS/PostgreSQL backend and a Next.js frontend.

## Tech Stack

- Backend: NestJS, TypeORM, PostgreSQL, JWT auth, Swagger
- Frontend: Next.js, React, NextAuth, TanStack Query, Vitest
- Database: PostgreSQL 16 via Docker Compose

## Prerequisites

- Node.js 20+
- npm
- Docker Desktop, or another Docker runtime, for PostgreSQL

## Quick Start

From the repository root:

```powershell
cd backend
Copy-Item .env.example .env
npm ci
docker compose up -d postgres
npm run migration:run
npm run start:dev
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item .env.example .env`.

When running only the `postgres` service, run `npm run migration:run` manually after PostgreSQL is started. This creates the application tables.

The API runs at `http://localhost:3001/api`.
Swagger docs are available at `http://localhost:3001/api/docs`.

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

The web app runs at `http://localhost:3000`.

The frontend uses `http://localhost:3001/api` by default. To customize frontend environment variables, copy the example file:

```powershell
cd frontend
Copy-Item .env.example .env
```

On macOS/Linux, use `cp .env.example .env` instead. Then update `frontend/.env` if needed:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
AUTH_SECRET=replace-with-a-local-dev-secret
```

## Docker API Option

To run PostgreSQL and the backend API together:

```powershell
cd backend
Copy-Item .env.example .env
docker compose up -d --build
```

In this mode, the API container runs database migrations on startup because `DB_MIGRATIONS_RUN` is set to `true` in `docker-compose.yml`.

Then start the frontend separately with:

```powershell
cd frontend
npm ci
npm run dev
```

## Testing

Run backend unit tests:

```powershell
cd backend
npm test
```

Run frontend tests:

```powershell
cd frontend
npm test
```

Useful checks before submitting:

```powershell
cd backend
npm test
npm run build

cd ..\frontend
npm test
npm run lint
npm run build
```

## Environment Variables

Backend variables are defined in `backend/.env.example`.

| Variable            | Default                               | Purpose                                        |
| ------------------- | ------------------------------------- | ---------------------------------------------- |
| `PORT`              | `3001`                                | Backend HTTP port                              |
| `API_PREFIX`        | `api`                                 | Prefix for all API routes                      |
| `DB_HOST`           | `localhost`                           | PostgreSQL host for local development          |
| `DB_PORT`           | `5432`                                | PostgreSQL port                                |
| `DB_USERNAME`       | `postgres`                            | PostgreSQL user                                |
| `DB_PASSWORD`       | `postgres`                            | PostgreSQL password                            |
| `DB_NAME`           | `data_wow`                            | PostgreSQL database                            |
| `DB_MIGRATIONS_RUN` | `false`                               | Set to `true` to run migrations on app startup |
| `JWT_SECRET`        | `change-me-to-at-least-32-characters` | JWT signing secret                             |
| `JWT_EXPIRES_IN`    | `1d`                                  | Access token lifetime                          |

## API Documentation

The API is documented with Swagger. After starting the backend, visit `http://localhost:3001/api/docs` to explore all endpoints, request/response schemas, and try them out.

## Notes

- All registered users can switch between User and Admin roles

## Bonus Tasks: Theory & Strategy

### 1. Performance Optimization

If the dataset becomes massive or traffic grows, I would keep indexes on high-cardinality lookup and sort fields such as reservations.user_id, reservations.concert_id, and history pagination fields like reservation_logs.created_at. I would also make sure large lists use pagination so the API does not return too much data at once.

Further improvements can include caching data that does not change often, such as concert lists, concert details so the system does not query the database every time. Frontend assets such as images, fonts, and public files can also be served through a CDN to improve loading speed.

### 2. Concurrency Control / Race Condition

For now, I would handle seat reservation inside a database transaction and lock the concert row while updating the seat count. This makes sure only one request can update the same concert’s reserved seats at a time. Each request checks available seats, creates the reservation, updates reservedSeats, and commits. If the concert is already full, it returns a conflict response.

Further improvements can include database constraints to make sure reserved_seats never exceeds total_seats, and a unique index to prevent the same user from reserving the same concert more than once. For very high traffic, a message queue can be used to process reservation requests in order, especially per concert, so the system can handle traffic spikes more smoothly. However, the database transaction should still be the final source of truth to prevent overbooking.
