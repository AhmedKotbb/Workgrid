# Subscriptions & Billing

## 1. Overview

Each organization has a subscription plan. New organizations start on Free. Free has usage limits. Pro removes those limits.

Billing is simulated for this learning project. Workgrid records plan changes and billing history without a real payment provider. Free plan enforcement is MVP. Simulated upgrade, downgrade, and billing history are SHOULD HAVE.

## 2. Goals

- Define Free and Pro plans. `MUST HAVE`
- Assign Free to every new organization. `MUST HAVE`
- Enforce Free limits for members, projects, and tasks. `MUST HAVE`
- Show current plan and usage to Owner. `MUST HAVE`
- Allow Owner to upgrade or downgrade with simulated billing. `SHOULD HAVE`
- Keep billing history. `SHOULD HAVE`
- Block new usage after downgrade until the organization is within Free limits. `SHOULD HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can view plan and usage, and can upgrade or downgrade. |
| Admin | Can view current plan and usage. Cannot change the plan. |
| Member | Can view current plan name. Cannot change the plan. |
| Super Admin | Can view organization plans and manage plan definitions. See [14-super-admin.md](./14-super-admin.md). |

## 4. Functional Requirements

1. The system shall provide a Free plan and a Pro plan. `MUST HAVE`
2. The system shall assign Free to every new organization. `MUST HAVE`
3. The system shall enforce a Free limit of 5 members. `MUST HAVE`
4. The system shall enforce a Free limit of 3 projects. `MUST HAVE`
5. The system shall enforce a Free limit of 100 tasks per project. `MUST HAVE`
6. The system shall treat Pro as unlimited members, projects, and tasks. `MUST HAVE`
7. The system shall show current usage against plan limits. `MUST HAVE`
8. The system shall reject actions that would exceed the current plan limits. `MUST HAVE`
9. The system shall allow Owner to upgrade from Free to Pro with simulated billing. `SHOULD HAVE`
10. The system shall allow Owner to downgrade from Pro to Free. `SHOULD HAVE`
11. The system shall keep existing data after downgrade. `SHOULD HAVE`
12. The system shall block new members, projects, or tasks that would exceed Free limits after downgrade. `SHOULD HAVE`
13. The system shall record billing history for simulated plan changes. `SHOULD HAVE`
14. The system shall show billing history to Owner. `SHOULD HAVE`
15. The system shall integrate a real payment provider. `NICE TO HAVE`

## 5. Business Rules

1. Plans are platform-level definitions. Organization subscription state is tenant-owned.
2. Free limits:
   - 5 members
   - 3 projects
   - 100 tasks per project
3. Pro limits: unlimited members, projects, and tasks.
4. Pending invitations do not count as members. Accepted memberships count.
5. Archived projects count toward the project limit. Permanently deleted projects do not.
6. Subtasks count toward the per-project task limit.
7. Only Owner can upgrade or downgrade.
8. Simulated upgrade immediately sets the plan to Pro and writes a billing history record.
9. Simulated downgrade immediately sets the plan to Free and writes a billing history record.
10. Downgrade is allowed even if usage is over Free limits.
11. After downgrade, existing members, projects, and tasks remain usable.
12. After downgrade, the system blocks:
    - accepting invitations or adding members if members are already 5 or more
    - creating projects if projects are already 3 or more
    - creating tasks or subtasks in a project that already has 100 or more tasks
13. If usage later falls within Free limits, blocked create actions become available again.
14. Billing history records plan, action, actor, and timestamp.
15. No card data is collected in the learning MVP.
16. Super Admin can change an organization's plan from the platform area. That change is also written to billing history.
17. Suspended organizations keep their plan, but members cannot use billing screens.

## 6. User Stories

- As an Owner, I want my new organization to start on Free, so that I can try Workgrid immediately.
- As an Owner, I want to see usage limits, so that I know when the organization is close to a limit.
- As a Member, I want a clear error when a Free limit is reached, so that I understand why an action failed.
- As an Owner, I want to upgrade to Pro, so that the organization can grow past Free limits.
- As an Owner, I want to downgrade to Free, so that I can return to the default plan without losing existing data.
- As an Owner, I want billing history, so that I can see past plan changes.

## 7. Acceptance Criteria

1. **Default plan**
   - Given a verified user creates an organization
   - When the organization is created
   - Then its plan is Free.

2. **Member limit**
   - Given a Free organization with 5 members
   - When an invitee tries to accept an invitation
   - Then acceptance is blocked.

3. **Project limit**
   - Given a Free organization with 3 projects
   - When a user tries to create a project
   - Then creation is blocked.

4. **Task limit**
   - Given a Free project with 100 tasks
   - When a user tries to create a task
   - Then creation is blocked.

5. **Upgrade**
   - Given simulated billing is enabled and the Owner is on Free
   - When the Owner upgrades to Pro
   - Then the plan becomes Pro and a billing history record is created.

6. **Downgrade over limit**
   - Given a Pro organization with 6 members
   - When the Owner downgrades to Free
   - Then existing members remain and new member acceptance is blocked.

7. **Admin cannot upgrade**
   - Given an Admin
   - When they try to change the plan
   - Then the request is denied.

## 8. Data Requirements

**Plan** (platform-level)

- Unique identifier
- Name: Free or Pro
- Member limit, empty if unlimited
- Project limit, empty if unlimited
- Tasks per project limit, empty if unlimited
- Active flag

**Organization subscription** (tenant-owned)

- Organization identifier
- Plan identifier
- Status
- Started timestamp
- Updated timestamp

**Usage counters** (tenant-owned, can be computed)

- Member count
- Project count
- Task count per project

**Billing history** (tenant-owned)

- Unique identifier
- Organization identifier
- Actor user identifier
- Action: `upgrade`, `downgrade`, `admin_change`
- From plan
- To plan
- Created timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Get current subscription | Return plan and usage for the current organization. |
| List plans | Return available plans. |
| Upgrade plan | Simulate upgrade to Pro. SHOULD HAVE |
| Downgrade plan | Simulate downgrade to Free. SHOULD HAVE |
| List billing history | Return simulated billing events. SHOULD HAVE |

Limit checks are internal and used by invitation, project, and task APIs.

## 10. Security & Authorization

- Subscription reads require organization membership.
- Plan changes require Owner, except Super Admin platform actions.
- Billing history is visible to Owner. Admin can view current plan and usage.
- Usage and billing records are tenant-scoped.
- Simulated billing must not collect or store payment card data.

## 11. Out of Scope

- Real payment processing in MVP
- Invoices and tax calculation
- Coupons
- Trials
- Per-seat Pro pricing
- Multiple paid add-ons

## 12. Dependencies

- [02-organizations.md](./02-organizations.md)
- [03-organization-invitations.md](./03-organization-invitations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [06-projects.md](./06-projects.md)
- [07-tasks.md](./07-tasks.md)
- Super Admin plan management: [14-super-admin.md](./14-super-admin.md)
