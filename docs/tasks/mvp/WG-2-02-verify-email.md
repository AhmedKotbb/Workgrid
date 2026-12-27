# WG-2-02 Verify email

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** A user can verify email and resend the verification message.
- **PRD:** [Authentication](../../prds/01-authentication.md)
- **TRD:** [Authentication TRD](../../trds/01-authentication.md)
- **Dependencies:** [WG-2-00](WG-2-00-register-a-user-and-start-a-session.md), [WG-2-01](WG-2-01-log-in-restore-session-and-log-out.md)
- **Acceptance criteria:**
  - Verification token expires after 24 hours.
  - A valid token marks the email verified.
  - Used or expired tokens fail.
  - Unverified users see a verification banner.
  - Unverified users cannot create or join an organization.
- **Done definition:** Shared done definition, plus verification tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-2-01](./WG-2-01-log-in-restore-session-and-log-out.md) | [Task index](../README.md) | Next: [WG-2-03](./WG-2-03-reset-a-forgotten-password.md)
