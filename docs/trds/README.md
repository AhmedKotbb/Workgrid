# Workgrid TRDs

This folder contains the technical requirements for Workgrid. TRDs describe how to implement the PRDs in `docs/prds/`.

## Read First

1. [Architecture Overview](./architecture-overview.md)
2. [Coding Standards](./coding-standards.md)
3. [Data Model](./data-model.md)

Then implement feature TRDs in numeric order.

## Feature TRDs

| Order | Document | Implements |
| --- | --- | --- |
| 01 | [Authentication](./01-authentication.md) | [PRD 01](../prds/01-authentication.md) |
| 02 | [Organizations](./02-organizations.md) | [PRD 02](../prds/02-organizations.md) |
| 03 | [Invitations](./03-organization-invitations.md) | [PRD 03](../prds/03-organization-invitations.md) |
| 04 | [RBAC](./04-role-based-access-control.md) | [PRD 04](../prds/04-role-based-access-control.md) |
| 05 | [Teams](./05-teams.md) | [PRD 05](../prds/05-teams.md) |
| 06 | [Projects](./06-projects.md) | [PRD 06](../prds/06-projects.md) |
| 07 | [Tasks](./07-tasks.md) | [PRD 07](../prds/07-tasks.md) |
| 08 | [Comments](./08-comments-and-collaboration.md) | [PRD 08](../prds/08-comments-and-collaboration.md) |
| 09 | [Project Views](./09-project-views.md) | [PRD 09](../prds/09-project-views.md) |
| 10 | [Notifications](./10-notifications.md) | [PRD 10](../prds/10-notifications.md) |
| 11 | [Activity & Audit](./11-activity-and-audit-logs.md) | [PRD 11](../prds/11-activity-and-audit-logs.md) |
| 12 | [Dashboard](./12-dashboard-and-analytics.md) | [PRD 12](../prds/12-dashboard-and-analytics.md) |
| 13 | [Billing](./13-subscriptions-and-billing.md) | [PRD 13](../prds/13-subscriptions-and-billing.md) |
| 14 | [Super Admin](./14-super-admin.md) | [PRD 14](../prds/14-super-admin.md) |

## Stack Summary

- Monorepo with npm workspaces
- API: Node.js 22, Express, tRPC, Zod, Prisma, PostgreSQL
- Web: React, TypeScript, Vite, Tailwind, React Router, TanStack Query
- Local infrastructure: Docker Compose for PostgreSQL and Mailpit

## Shared Technical Rules

- Tenant procedures receive `organizationSlug` from the frontend URL.
- Sessions use httpOnly cookies and PostgreSQL session rows.
- Backend code uses router → service class → repository class → Prisma.
- Product behavior comes from the PRDs. If a TRD and PRD disagree, the PRD wins and the TRD must be updated.

Implementation tasks live in [docs/tasks](../tasks/README.md).
