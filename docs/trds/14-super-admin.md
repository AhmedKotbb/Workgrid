# Super Admin Technical Design

## 1. Purpose

Implement platform administration as defined in [PRD 14](../prds/14-super-admin.md). Super Admin is separate from organization roles.

## 2. Related Documents

- [PRD 14 Super Admin](../prds/14-super-admin.md)
- [TRD 01 Authentication](./01-authentication.md)
- [TRD 02 Organizations](./02-organizations.md)
- [TRD 04 RBAC](./04-role-based-access-control.md)
- [TRD 13 Billing](./13-subscriptions-and-billing.md)

## 3. Scope

MVP:

- Seed Super Admin
- List and inspect organizations
- Suspend and restore organizations
- Restore soft-deleted organizations
- List and inspect users
- Block customer access to suspended or deleted organizations

Later:

- Plan management
- Platform statistics
- Deactivate users
- Platform audit history

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `AdminOrganizationService` | List, inspect, suspend, restore organizations |
| `AdminUserService` | List and inspect users |
| `AdminStatsService` | Platform counts, later |
| `AuthorizationService` | Super Admin assertion |
| `SeedService` | Create plans and Super Admin |

### 4.2 Seed

On setup:

1. Upsert Free and Pro plans.
2. Create Super Admin from `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` if missing.
3. Set `isSuperAdmin = true` and `emailVerifiedAt`.

Registration never sets `isSuperAdmin`.

### 4.3 Suspend and restore

- Suspend sets organization `status = suspended`
- Restore from suspended or deleted sets `status = active` and clears `deletedAt` when needed
- Customer `TenantService` treats suspended and deleted organizations as not found

### 4.4 Access model

Super Admin procedures use `superAdminProcedure`. They do not require `organizationSlug` membership. They do not grant the Super Admin a customer project session.

## 5. Data Model

Uses `User.isSuperAdmin`, `User.isActive`, `Organization.status`, and `Plan`.

Later platform audit records can live in a `PlatformAuditLog` table.

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `admin.listOrganizations` | Super Admin | List organizations |
| `admin.getOrganization` | Super Admin | Organization details |
| `admin.suspendOrganization` | Super Admin | Suspend organization |
| `admin.restoreOrganization` | Super Admin | Restore suspended or deleted organization |
| `admin.listUsers` | Super Admin | List users |
| `admin.getUser` | Super Admin | User details and memberships |
| `admin.updatePlan` | Super Admin | Update plan limits, later |
| `admin.changeOrganizationPlan` | Super Admin | Change org plan, later |
| `admin.stats` | Super Admin | Platform statistics, later |
| `admin.deactivateUser` | Super Admin | Deactivate user, later |

## 7. Authorization and Tenancy

- Super Admin APIs require `isSuperAdmin`.
- Organization Owner cannot call admin procedures.
- Super Admin does not automatically become an organization member.
- Customer tenant APIs still enforce membership and organization status.

## 8. Frontend Design

- `/admin` layout, separate from organization shell
- Organization table with status, plan, member count
- Organization detail with suspend/restore
- User table with verification state and organization count
- Route guard redirects non-Super Admin users

## 9. Validation Rules

- Organization id required for suspend/restore
- User id required for user detail
- Seed password follows the same minimum length as normal passwords

## 10. Errors

| Case | Code |
| --- | --- |
| Non-admin calls admin API | `FORBIDDEN` |
| Unknown organization | `NOT_FOUND` |
| Inactive user login | `UNAUTHORIZED` |

## 11. Testing

- Seeded Super Admin can open admin procedures
- Organization Owner cannot open admin procedures
- Suspend blocks member access
- Restore returns organization to active
- Soft-deleted organization can be restored by Super Admin

## 12. Out of Scope

- Impersonation
- Hard delete
- Editing customer tasks as Super Admin

## 13. Dependencies

- Authentication, organizations, RBAC, billing seed data
