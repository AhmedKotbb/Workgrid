# WG-2-00 Register a user and start a session

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** A guest can create an account and become logged in.
- **PRD:** [Authentication](../../prds/01-authentication.md)
- **TRD:** [Authentication TRD](../../trds/01-authentication.md)
- **Dependencies:** [WG-1-03](WG-1-03-create-the-prisma-foundation-and-seed-plans.md), [WG-1-04](WG-1-04-create-the-web-app-skeleton.md), [WG-1-05](WG-1-05-add-the-api-test-harness.md)
- **Acceptance criteria:**
  - Register accepts name, email, and password.
  - Duplicate email is rejected.
  - Password is stored with Argon2id.
  - A 7-day session cookie is set.
  - A verification email is sent to Mailpit.
  - The register page creates the account and lands the user in the authenticated app.
- **Done definition:** Shared done definition, plus register integration tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-1-05](./WG-1-05-add-the-api-test-harness.md) | [Task index](../README.md) | Next: [WG-2-01](./WG-2-01-log-in-restore-session-and-log-out.md)
