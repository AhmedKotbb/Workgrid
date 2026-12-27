# Role-Based Access Control Technical Design

## 1. Purpose

Implement platform and organization authorization as defined in [PRD 04](../prds/04-role-based-access-control.md). This TRD is the technical source of truth for permission checks.

## 2. Related Documents

- [PRD 04 RBAC](../prds/04-role-based-access-control.md)
- [Architecture Overview](./architecture-overview.md)
- [TRD 02 Organizations](./02-organizations.md)

## 3. Scope

MVP:

- Owner, Admin, Member checks
- Super Admin checks
- Project visibility checks
- Procedure-level auth guards

Later:

- No custom roles

## 4. Backend Design

### 4.1 Procedure types

| Procedure | Requirement |
| --- | --- |
| `publicProcedure` | No session |
| `authenticatedProcedure` | Valid session and active user |
| `verifiedProcedure` | Authenticated and email verified |
| `organizationProcedure` | Verified member of active organization from `organizationSlug` |
| `superAdminProcedure` | Authenticated Super Admin |

### 4.2 Classes

| Class | Responsibility |
| --- | --- |
| `AuthorizationService` | Role and permission assertions |
| `TenantService` | Organization membership and status |
| `ProjectAccessService` | Project visibility and archived checks |

### 4.3 AuthorizationService methods

- `assertOrgRole(membership, roles[])`
- `assertOwner(membership)`
- `assertOwnerOrAdmin(membership)`
- `assertSuperAdmin(user)`
- `assertCanManageProject(membership, project)`
- `assertCanAccessProject(membership, project, projectMembership)`
- `assertCanDeleteTask(membership, task, projectMembership)`

Services call these methods. Routers do not duplicate the matrix.

### 4.4 Permission matrix

Implement the matrix in [PRD 04](../prds/04-role-based-access-control.md). Important technical rules:

- Owner can do every organization action
- Admin cannot transfer ownership, delete organization, or manage billing
- Member can create projects and work on projects they belong to
- Owner and Admin can access all projects in the organization
- Member project access requires `ProjectMember`
- Task delete: creator, Owner, or Admin
- Comment delete any: Owner or Admin
- Organization dashboard and audit logs: Owner or Admin

### 4.5 Error mapping

- No session: `UNAUTHORIZED`
- Authenticated but not allowed: `FORBIDDEN`
- Not a member or cross-tenant resource: `NOT_FOUND`

## 5. Data Model

- `OrganizationMember.role`
- `ProjectMember`
- `User.isSuperAdmin`

No permission table in MVP. Permissions are derived from role.

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `organization.getMembership` | Organization member | Return current role |
| `organization.updateMemberRole` | Owner or Admin | Assign Admin or Member |

Most authorization is enforced inside feature procedures.

## 7. Authorization and Tenancy

- Role is always read from membership in the resolved organization.
- Role in organization A has no effect in organization B.
- Super Admin flag does not grant customer organization membership.
- Suspended or deleted organizations fail tenant resolution.

## 8. Frontend Design

- `auth.me` returns `isSuperAdmin`
- `organization.get` or `organization.getMembership` returns current role
- Route guards:
  - guest routes
  - authenticated routes
  - organization routes
  - `/admin` Super Admin route
- UI hides forbidden actions, but server checks remain mandatory

## 9. Validation Rules

- Role assignment accepts only `admin` or `member`
- `organizationSlug` required on tenant procedures

## 10. Errors

| Case | Code |
| --- | --- |
| Member invites | `FORBIDDEN` |
| Admin changes billing | `FORBIDDEN` |
| Member opens hidden project | `NOT_FOUND` |
| Customer opens Super Admin API | `FORBIDDEN` |

## 11. Testing

- Member cannot invite
- Admin cannot delete organization
- Member cannot open a project they do not belong to
- Owner can open any project in the organization
- Owner in org A is only Member in org B after switch
- Super Admin APIs reject organization owners

## 12. Out of Scope

- Custom roles
- Project-level roles
- Permission editor UI

## 13. Dependencies

- Authentication
- Organizations
- Used by every tenant feature
