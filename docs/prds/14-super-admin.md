# Super Admin

## 1. Overview

Super Admin is the platform operator role for Workgrid. Super Admin manages organizations, users, plans, and platform health. This role is separate from organization Owner, Admin, and Member.

The first Super Admin account is seeded. Super Admin uses the same login flow as other users, then accesses a platform area that customer organization roles cannot open.

## 2. Goals

- Provide a seeded Super Admin account. `MUST HAVE`
- Allow Super Admin to list and inspect organizations. `MUST HAVE`
- Allow Super Admin to list and inspect users. `MUST HAVE`
- Allow Super Admin to suspend and restore organizations. `MUST HAVE`
- Allow Super Admin to restore soft-deleted organizations. `MUST HAVE`
- Allow Super Admin to manage subscription plans. `SHOULD HAVE`
- Show platform statistics. `SHOULD HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Super Admin | Full platform administration. |
| Owner, Admin, Member | No access to the Super Admin area. |
| Guest | No access. |

Super Admin does not become a member of customer organizations by using platform tools.

## 4. Functional Requirements

1. The system shall seed one Super Admin account during setup. `MUST HAVE`
2. The system shall restrict the Super Admin area to users with the Super Admin flag. `MUST HAVE`
3. The system shall allow Super Admin to list organizations with name, status, plan, and member count. `MUST HAVE`
4. The system shall allow Super Admin to view organization details. `MUST HAVE`
5. The system shall allow Super Admin to suspend an organization. `MUST HAVE`
6. The system shall allow Super Admin to restore a suspended organization. `MUST HAVE`
7. The system shall allow Super Admin to restore a soft-deleted organization. `MUST HAVE`
8. The system shall allow Super Admin to list users with name, email, verification state, and organization count. `MUST HAVE`
9. The system shall allow Super Admin to view a user's organization memberships. `MUST HAVE`
10. The system shall block customer access to suspended or deleted organizations. `MUST HAVE`
11. The system shall allow Super Admin to view and update plan limits. `SHOULD HAVE`
12. The system shall allow Super Admin to change an organization's plan. `SHOULD HAVE`
13. The system shall show platform statistics: organization count, user count, active organization count, and suspended organization count. `SHOULD HAVE`
14. The system shall allow Super Admin to deactivate a user account. `SHOULD HAVE`
15. The system shall record Super Admin actions in platform audit history. `SHOULD HAVE`

## 5. Business Rules

1. Super Admin is a platform permission, not an organization role.
2. Registration never grants Super Admin.
3. The seeded Super Admin email and password come from setup configuration.
4. Suspended organizations keep their data. Members cannot switch into them or use their tenant APIs.
5. Restoring a suspended organization returns it to `active`.
6. Soft-deleted organizations are hidden from members. Super Admin can restore them to `active`.
7. Super Admin cannot hard-delete organization data in MVP.
8. Super Admin can inspect organization metadata, members, and plan. Super Admin does not use customer project APIs as if they were a project member.
9. Deactivating a user prevents login. Organization memberships remain for history.
10. Super Admin cannot remove the last remaining Super Admin account.
11. Plan limit changes apply to future limit checks. Existing over-limit data is kept, and new usage is blocked until the organization is within limits.
12. Platform statistics are global and are not shown in customer dashboards.
13. Customer users who guess Super Admin URLs receive forbidden.

## 6. User Stories

- As a Super Admin, I want to list organizations, so that I can operate the platform.
- As a Super Admin, I want to suspend an organization, so that I can stop access when needed.
- As a Super Admin, I want to restore a deleted organization, so that an accidental deletion can be reversed.
- As a Super Admin, I want to list users, so that I can support accounts.
- As a Super Admin, I want platform statistics, so that I can see overall usage.
- As a Super Admin, I want to manage plans, so that Free and Pro limits stay correct.

## 7. Acceptance Criteria

1. **Seeded access**
   - Given the seeded Super Admin account
   - When that user logs in
   - Then the Super Admin area is available.

2. **Customer block**
   - Given an Organization Owner
   - When they open a Super Admin URL
   - Then the request is denied.

3. **Suspend organization**
   - Given an active organization
   - When Super Admin suspends it
   - Then members cannot access that organization and its status is `suspended`.

4. **Restore suspended organization**
   - Given a suspended organization
   - When Super Admin restores it
   - Then members can access it again.

5. **Restore deleted organization**
   - Given a soft-deleted organization
   - When Super Admin restores it
   - Then the organization status becomes `active` and members can access it again.

6. **List users**
   - Given Super Admin
   - When they open the user list
   - Then platform users are returned with verification state and organization count.

7. **Platform statistics**
   - Given platform statistics are enabled
   - When Super Admin opens the platform dashboard
   - Then organization and user counts are shown.

## 8. Data Requirements

**User** (platform-level)

- Super Admin flag
- Account active flag

**Organization** (tenant-owned, inspected by platform)

- Status
- Plan
- Member count
- Created timestamp

**Plan** (platform-level)

- Limits as defined in [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)

**Platform audit record** (platform-level, SHOULD HAVE)

- Actor user identifier
- Action
- Target type
- Target identifier
- Created timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| List organizations | Return platform organization list. |
| Get organization | Return organization details for Super Admin. |
| Suspend organization | Block member access to an organization. |
| Restore organization | Return a suspended or deleted organization to active. |
| List users | Return platform users. |
| Get user | Return a user and their memberships. |
| Deactivate user | Prevent a user from logging in. SHOULD HAVE |
| Update plan | Change plan limits. SHOULD HAVE |
| Change organization plan | Set an organization's plan. SHOULD HAVE |
| Get platform statistics | Return platform counts. SHOULD HAVE |

## 10. Security & Authorization

- Super Admin APIs require authentication and the Super Admin flag.
- Organization roles never grant Super Admin APIs.
- Super Admin actions must be explicit platform operations.
- Suspended and deleted organization checks apply to all customer tenant APIs.
- Seed credentials must be changed after first setup in any shared environment.
- Super Admin must not receive customer session cookies or passwords.

## 11. Out of Scope

- Impersonating a customer user
- Hard delete of organizations
- Editing customer tasks as Super Admin
- Multi-region platform operations
- Customer support ticket system

## 12. Dependencies

- [01-authentication.md](./01-authentication.md)
- [02-organizations.md](./02-organizations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)
