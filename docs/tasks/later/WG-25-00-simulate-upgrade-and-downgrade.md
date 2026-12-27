# WG-25-00 Simulate upgrade and downgrade

- **Scope:** LATER
- **Priority:** SHOULD HAVE
- **Shared done definition:** [task index](../README.md)

- **Status:** todo
- **Goal:** Owner can change between Free and Pro without a real payment provider.
- **PRD:** [Subscriptions & Billing](../../prds/13-subscriptions-and-billing.md)
- **TRD:** [Billing TRD](../../trds/13-subscriptions-and-billing.md)
- **Dependencies:** [WG-6-00](../mvp/WG-6-00-enforce-free-plan-usage-limits.md)
- **Acceptance criteria:**
  - Only Owner can change plan.
  - Upgrade sets Pro immediately.
  - Downgrade keeps existing data and blocks new usage over Free limits.
- **Done definition:** Shared done definition.

## How to implement

1. Confirm every dependency task is `done`.
2. Read the linked PRD and TRD sections.
3. Implement only this task.
4. Check every acceptance criterion.
5. Update **Status** to `done`.

Previous: [WG-24-02](./WG-24-02-add-completion-trend-charts.md) | [Task index](../README.md) | Next: [WG-25-01](./WG-25-01-show-billing-history.md)
