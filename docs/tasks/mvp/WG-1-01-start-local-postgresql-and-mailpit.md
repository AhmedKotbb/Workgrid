# WG-1-01 Start local PostgreSQL and Mailpit

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Run local infrastructure with Docker Compose.
- **PRD:** [Authentication](../../prds/01-authentication.md)
- **TRD:** [Architecture Overview](../../trds/architecture-overview.md)
- **Dependencies:** [WG-1-00](WG-1-00-initialize-the-monorepo.md)
- **Acceptance criteria:**
  - `docker-compose.yml` starts PostgreSQL and Mailpit.
  - API and web are not containerized.
  - `.env.example` documents `DATABASE_URL`, SMTP settings, `WEB_ORIGIN`, and `APP_URL`.
- **Done definition:** Shared done definition, plus a developer can start both services and open Mailpit.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-1-00](./WG-1-00-initialize-the-monorepo.md) | [Task index](../README.md) | Next: [WG-1-02](./WG-1-02-create-the-api-skeleton.md)
