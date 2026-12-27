# WG-2-03 Reset a forgotten password

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** A user can reset a password from email.
- **PRD:** [Authentication](../../prds/01-authentication.md)
- **TRD:** [Authentication TRD](../../trds/01-authentication.md)
- **Dependencies:** [WG-2-01](WG-2-01-log-in-restore-session-and-log-out.md)
- **Acceptance criteria:**
  - Reset request always returns a generic success message.
  - Reset token expires after 1 hour.
  - Successful reset updates the password, ends old sessions, and starts a new session.
  - Forgot-password and reset pages work.
- **Done definition:** Shared done definition, plus password reset tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-2-02](./WG-2-02-verify-email.md) | [Task index](../README.md) | Next: [WG-2-04](./WG-2-04-view-and-update-profile.md)
