# Workgrid

A multi-tenant project management platform that helps teams organize projects, manage tasks, collaborate, and track progress across workspaces.

## Requirements

- Node.js 22 LTS
- npm
- Docker and Docker Compose

This repository is an npm workspaces monorepo:

- `apps/api` — Express + tRPC API
- `apps/web` — React web app

Each app has its own env file:

- `apps/api/.env` — API, database, mail, and session settings
- `apps/web/.env` — frontend settings such as `VITE_API_URL`

## Setup

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
docker compose up -d
```

PostgreSQL runs on `localhost:5433`. Mailpit SMTP runs on `localhost:1025`, and the Mailpit UI is at [http://localhost:8025](http://localhost:8025).

API and web run on the host, not in Docker.

```bash
npm run db:migrate --workspace=@workgrid/api
npm run db:seed --workspace=@workgrid/api
npm run dev:api
npm run dev:web
```

The API runs at [http://localhost:3000](http://localhost:3000). The web app runs at [http://localhost:5173](http://localhost:5173).

## Tests

Create the test database once:

```bash
docker compose exec postgres psql -U workgrid -d postgres -c "CREATE DATABASE workgrid_test;"
cp apps/api/.env.test.example apps/api/.env.test
```

Then apply migrations to the test database and run tests:

```bash
DATABASE_URL='postgresql://workgrid:workgrid@localhost:5433/workgrid_test?schema=public' npm run db:migrate:deploy --workspace=@workgrid/api
npm test
```

Product and technical docs live in `docs/`.
