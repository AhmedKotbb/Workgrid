# Workgrid Architecture Overview

## 1. Purpose

This document defines the technical architecture for Workgrid. Feature TRDs implement the PRDs using this architecture. Product behavior stays in `docs/prds/`. This document covers system structure, stack, tenancy, security, and local runtime.

## 2. Confirmed Technical Decisions

| Topic | Decision |
| --- | --- |
| Repository | npm workspaces monorepo: `apps/api` and `apps/web` |
| Backend language | TypeScript |
| API runtime | Node.js 22, Express, tRPC |
| Validation | Zod on every tRPC input |
| Database | PostgreSQL in Docker Compose |
| ORM | Prisma |
| Tenancy | Shared database and schema; tenant-owned tables include `organizationId` |
| Auth | Server sessions in PostgreSQL, httpOnly cookies |
| Password hashing | Argon2id |
| Identifiers | UUID |
| Current organization | Organization slug in the frontend URL, passed to tenant procedures |
| Email in development | Nodemailer + Mailpit |
| Jobs | In-process `node-cron` |
| Backend layers | tRPC router → service class → repository class → Prisma |
| Frontend | React, TypeScript, Vite, Tailwind, React Router, TanStack Query, tRPC client |
| UI | Custom Tailwind components |
| Kanban | dnd-kit drag and drop, plus status dropdown fallback |
| Types | Web app imports `AppRouter` from the API package |
| Quality | ESLint + Prettier |
| Tests | Vitest unit tests for services; API integration tests for auth, tenancy, and RBAC |
| Local Docker | PostgreSQL and Mailpit only; API and web run on the host |
| Node | 22 LTS |

## 3. System Context

```text
Browser (React)
    |  cookie session + tRPC
    v
Express + tRPC API
    |-- Prisma --> PostgreSQL
    |-- Nodemailer --> Mailpit (dev) / SMTP (later)
    +-- node-cron jobs
```

The web app never talks to PostgreSQL. All reads and writes go through tRPC.

## 4. Monorepo Layout

```text
workgrid/
  apps/
    api/
      prisma/
        schema.prisma
        seed.ts
      src/
        main.ts
        app.ts
        config/
        trpc/
        modules/
        jobs/
        lib/
      tests/
    web/
      src/
        main.tsx
        app/
        routes/
        features/
        components/
        lib/
  docker-compose.yml
  package.json
  docs/
    prds/
    trds/
```

`apps/api` exports the `AppRouter` type. `apps/web` imports that type only. Runtime backend code stays on the server.

## 5. Backend Runtime

### 5.1 Express

Express hosts:

- `GET /health` for liveness
- `/trpc` for all application procedures
- cookie parsing, CORS with credentials, and secure headers

Application features are tRPC procedures. REST is limited to health and tRPC transport.

### 5.2 tRPC

- One root router composed from module routers
- Public, authenticated, verified, organization, and super-admin procedures
- Zod input schemas in each module
- Context includes request, response, session, and current user

### 5.3 Module layers

Each backend module follows:

```text
router  ->  Service class  ->  Repository class  ->  Prisma
```

- **Router**: parse input, call one service method, return output
- **Service**: business rules, authorization orchestration, transactions
- **Repository**: Prisma queries only
- **Prisma**: persistence

Routers must not call Prisma. React components must not encode authorization rules as the only check.

### 5.4 Core modules

| Module | Responsibility |
| --- | --- |
| `auth` | Register, login, sessions, verification, password reset, profile |
| `organizations` | Tenants, membership, switching, settings |
| `invitations` | Invite, accept, reject, resend, revoke, expiry |
| `rbac` | Role and permission checks |
| `teams` | Teams, team members, project assignment |
| `projects` | Project lifecycle and membership |
| `tasks` | Tasks, subtasks, labels, assignment |
| `comments` | Task comments |
| `notifications` | In-app notifications |
| `dashboard` | Personal and organization dashboards |
| `billing` | Plans, usage limits, simulated billing |
| `admin` | Super Admin platform operations |
| `mail` | Email sending |
| `jobs` | Invitation expiry and later reminders |

## 6. Frontend Runtime

### 6.1 App shell

- Vite React app
- React Router for pages
- TanStack Query through the tRPC React client
- Tailwind for styling
- Cookie credentials included on tRPC requests

### 6.2 Route map

| Route | Purpose |
| --- | --- |
| `/login`, `/register` | Guest auth |
| `/verify-email`, `/forgot-password`, `/reset-password` | Account recovery and verification |
| `/invitations/:token` | View and accept or reject an invitation |
| `/orgs` | Organization picker and create organization |
| `/orgs/:orgSlug` | Personal dashboard |
| `/orgs/:orgSlug/settings` | Organization settings and members |
| `/orgs/:orgSlug/teams` | Teams |
| `/orgs/:orgSlug/projects` | Project list |
| `/orgs/:orgSlug/projects/:projectId` | Project board or list |
| `/orgs/:orgSlug/projects/:projectId/tasks/:taskId` | Task detail and comments |
| `/orgs/:orgSlug/notifications` | In-app notifications |
| `/orgs/:orgSlug/billing` | Plan and usage |
| `/admin` | Super Admin area |
| `/profile` | User profile |

Tenant pages read `orgSlug` from the URL and send it to organization procedures.

### 6.3 Frontend structure

```text
features/<feature>/
  components/
  hooks/
  pages/
components/   shared UI
lib/          tRPC client, auth helpers
routes/       route table and guards
```

Pages compose feature components. Shared buttons, inputs, dialogs, and layout live in `components/`.

## 7. Multi-Tenancy

1. Users are platform-level.
2. Organizations are tenants.
3. Every tenant-owned row stores `organizationId`.
4. Tenant procedures require `organizationSlug`.
5. The API loads the organization by slug, checks membership, and checks organization status.
6. Queries for tenant data always filter by the resolved `organizationId`.
7. A record from another organization returns not found.
8. Super Admin platform procedures do not use customer organization membership.

Current organization is not trusted from a client-only preference. The slug in the request is the source of tenant context.

## 8. Authentication and Sessions

1. Login creates a `Session` row and sets an httpOnly cookie.
2. The cookie value is a random token. The database stores a hash of that token.
3. Sessions expire after 7 days.
4. Logout deletes the current session and clears the cookie.
5. Password reset deletes all sessions for that user.
6. Cookies use `httpOnly`, `sameSite=lax`, and `secure` in production.
7. The web app sends credentials with tRPC calls.
8. CORS allows the web origin and credentials.

## 9. Authorization

Authorization has two layers:

- Platform: `isSuperAdmin`
- Organization: `owner`, `admin`, `member`

`AuthorizationService` is the single place for permission checks. Feature services call it before mutating or returning tenant data.

Project visibility:

- Owner and Admin can access every project in the organization
- Member can access a project only with project membership

## 10. Data and Persistence

- Prisma schema is the source of truth for tables
- UUID primary keys
- `createdAt` and `updatedAt` on mutable entities
- Soft delete for organizations through `status = deleted`
- Archive flag for projects
- Unique constraints for email, organization slug, membership pairs, and similar business keys
- Indexes on `organizationId` and common lookup fields

See [data-model.md](./data-model.md).

## 11. Email

Development:

- Mailpit SMTP on Docker Compose
- API sends mail through Nodemailer
- Developers open Mailpit to read verification, reset, and invitation emails

Email templates needed for MVP:

- Verify email
- Reset password
- Organization invitation

## 12. Background Jobs

`node-cron` runs inside the API process:

- Mark pending invitations expired after 7 days
- Later: task reminders

Jobs call the same services used by tRPC so rules stay in one place.

## 13. Configuration

Required environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection |
| `SESSION_COOKIE_NAME` | Session cookie name |
| `WEB_ORIGIN` | Allowed frontend origin |
| `SMTP_HOST`, `SMTP_PORT` | Mailpit or SMTP |
| `APP_URL` | Public web URL for email links |
| `SUPER_ADMIN_EMAIL` | Seeded Super Admin email |
| `SUPER_ADMIN_PASSWORD` | Seeded Super Admin password |
| `NODE_ENV` | Runtime environment |

Secrets stay in `.env` files and are never committed.

## 14. Local Development

1. Start Docker Compose for PostgreSQL and Mailpit.
2. Install npm workspace dependencies.
3. Run Prisma migrate and seed.
4. Start API and web from the host.

Seed creates:

- Free and Pro plans
- Super Admin user

## 15. Security Baseline

- Argon2id password hashes
- Hashed session, verification, reset, and invitation tokens
- Rate limit login, register, and password reset
- Generic login and reset responses where the PRD requires them
- Server-side authorization on every procedure
- Tenant filters on every tenant query
- No password or token values in API responses or logs

## 16. Testing Baseline

- Service unit tests for business rules
- Integration tests for register/login, tenant isolation, and RBAC
- Test database separate from local development data

## 17. Out of Scope for Architecture MVP

- Redis
- Microservices
- Real payment provider
- File storage for attachments
- Next.js
- Native mobile apps
- Kubernetes

## 18. Related Documents

- Product requirements: `docs/prds/`
- Coding standards: [coding-standards.md](./coding-standards.md)
- Data model: [data-model.md](./data-model.md)
- Feature TRDs: `01` through `14`
