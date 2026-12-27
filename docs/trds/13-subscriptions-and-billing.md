# Subscriptions and Billing Technical Design

## 1. Purpose

Implement Free and Pro plans, usage limits, and later simulated billing as defined in [PRD 13](../prds/13-subscriptions-and-billing.md).

## 2. Related Documents

- [PRD 13 Billing](../prds/13-subscriptions-and-billing.md)
- [TRD 02 Organizations](./02-organizations.md)
- [TRD 03 Invitations](./03-organization-invitations.md)
- [TRD 06 Projects](./06-projects.md)
- [TRD 07 Tasks](./07-tasks.md)

## 3. Scope

MVP:

- Seed Free and Pro
- Assign Free on organization create
- Enforce 5 members, 3 projects, 100 tasks per project
- Show plan and usage
- Pro is unlimited

Later:

- Simulated upgrade and downgrade
- Billing history
- Real payment provider is NICE TO HAVE

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `PlanService` | Read plans and current subscription |
| `UsageLimitService` | Count usage and assert limits |
| `BillingService` | Simulated upgrade and downgrade |
| `PlanRepository` | Plan persistence |
| `BillingHistoryRepository` | Billing history, later |

### 4.2 Limit checks

`UsageLimitService` is called by:

- Invitation accept and any future member add
- Project create
- Task and subtask create

Rules:

- Pending invitations do not count as members
- Archived projects count toward project limit
- Subtasks count toward task limit
- Null plan limit means unlimited
- Limit failures throw `PRECONDITION_FAILED`

### 4.3 Downgrade

When simulated downgrade is implemented:

- Plan changes immediately
- Existing data remains
- New creates are blocked while over Free limits

## 5. Data Model

MVP:

- `Plan`
- `Organization.planId`

Later:

- `BillingHistory`

Usage is counted, not stored, in MVP.

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `billing.getSubscription` | Organization member | Plan name for Members; plan and usage for Owner and Admin |
| `billing.listPlans` | Authenticated | Available plans |
| `billing.upgrade` | Owner | Simulated upgrade, later |
| `billing.downgrade` | Owner | Simulated downgrade, later |
| `billing.history` | Owner | Billing history, later |

Tenant procedures require `organizationSlug`.

## 7. Authorization and Tenancy

- Members can view the current plan name.
- Admin and Owner can view plan and usage.
- Only Owner can change plan.
- Admin cannot upgrade or downgrade.
- Billing records are tenant-scoped.
- No card data is collected.

## 8. Frontend Design

- `/orgs/:orgSlug/billing` shows plan, usage, and limits
- Limit errors from create/accept flows show a clear message
- Upgrade/downgrade buttons appear later for Owner only

## 9. Validation Rules

- Plan codes: `free`, `pro`
- Upgrade/downgrade later require Owner confirmation

## 10. Errors

| Case | Code |
| --- | --- |
| Limit exceeded | `PRECONDITION_FAILED` |
| Admin changes plan | `FORBIDDEN` |

## 11. Testing

- New organization is Free
- Sixth member cannot accept invitation
- Fourth project cannot be created
- 101st task in a project cannot be created
- Admin cannot change plan

## 12. Out of Scope for MVP

- Stripe or other payment providers
- Invoices, tax, coupons, trials
- Per-seat pricing

## 13. Dependencies

- Organizations, invitations, projects, tasks
- Super Admin plan management later
