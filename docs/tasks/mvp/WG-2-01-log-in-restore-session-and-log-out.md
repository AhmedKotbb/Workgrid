# WG-2-01 Log in, restore session, and log out

- **Scope:** MVP
- **Priority:** MUST HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** A user can log in, stay logged in, and log out of the current session.
- **PRD:** [Authentication](../../prds/01-authentication.md)
- **TRD:** [Authentication TRD](../../trds/01-authentication.md)
- **Dependencies:** [WG-2-00](WG-2-00-register-a-user-and-start-a-session.md)
- **Acceptance criteria:**
  - Login works before email verification.
  - Invalid login returns a generic error.
  - `auth.me` restores the session from the cookie.
  - Logout deletes the current session and clears the cookie.
  - Login and logout pages work in the browser.
- **Done definition:** Shared done definition, plus login/logout integration tests pass.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-2-00](./WG-2-00-register-a-user-and-start-a-session.md) | [Task index](../README.md) | Next: [WG-2-02](./WG-2-02-verify-email.md)
