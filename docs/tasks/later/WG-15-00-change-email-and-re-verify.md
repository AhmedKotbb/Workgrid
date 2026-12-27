# WG-15-00 Change email and re-verify

- **Scope:** LATER
- **Priority:** SHOULD HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** A user can change email and must verify the new address.
- **PRD:** [Authentication](../../prds/01-authentication.md)
- **TRD:** [Authentication TRD](../../trds/01-authentication.md)
- **Dependencies:** [WG-2-02](../mvp/WG-2-02-verify-email.md), [WG-2-04](../mvp/WG-2-04-view-and-update-profile.md)
- **Acceptance criteria:**
  - The new email must be unique.
  - After the change, the new email must be verified.
  - Organization create/join stays blocked until the new email is verified.
- **Done definition:** Shared done definition.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

[Task index](../README.md) | Next: [WG-15-01](./WG-15-01-log-out-of-all-sessions.md)
