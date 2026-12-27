# Organizations Technical Design

## 1. Purpose

Implement organization creation, settings, switching, membership, ownership transfer, leave, and soft delete as defined in [PRD 02](../prds/02-organizations.md).

## 2. Related Documents

- [PRD 02 Organizations](../prds/02-organizations.md)
- [TRD 01 Authentication](./01-authentication.md)
- [TRD 04 RBAC](./04-role-based-access-control.md)
- [TRD 13 Billing](./13-subscriptions-and-billing.md)
- [Data Model](./data-model.md)

## 3. Scope

MVP:

- Create organization
- List and switch organizations
- View and update settings
- List members, change roles, remove members
- Leave organization
- Transfer ownership
- Soft delete

Later:

- Description is SHOULD HAVE and may be included with settings
- Logo upload is NICE TO HAVE

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `OrganizationService` | Create, update, delete, transfer ownership |
| `MembershipService` | List, role change, remove, leave, cleanup |
| `SlugService` | Generate and validate unique slugs |
| `TenantService` | Resolve slug, membership, and organization status |
| `OrganizationRepository` | Organization persistence |
| `MembershipRepository` | Membership persistence |

### 4.2 Create organization

In one transaction:

1. Require authenticated and verified user.
2. Create organization with unique slug, `status = active`, Free plan, and `ownerUserId`.
3. Create membership with role `owner`.
4. Return organization slug for frontend navigation.

### 4.3 Tenant resolution

Organization procedures receive `organizationSlug`.

`TenantService`:

1. Load organization by slug.
2. Return `NOT_FOUND` if missing, suspended, or deleted for customer users.
3. Load membership for current user.
4. Return `NOT_FOUND` if the user is not a member.
5. Attach `{ organization, membership }` to procedure context.

### 4.4 Switching

Switching is a frontend navigation to `/orgs/:orgSlug`. The API does not need a separate switch mutation for tenant context. `organization.listMine` powers the picker.

### 4.5 Member removal cleanup

When a member is removed or leaves:

1. Delete organization membership.
2. Delete team memberships in that organization.
3. Delete project memberships in that organization.
4. Unassign tasks assigned to that user in that organization.

### 4.6 Ownership transfer

In one transaction:

1. Require current user is Owner.
2. Require target is an existing Admin or Member.
3. Set target role to `owner`.
4. Set previous owner role to `admin`.
5. Update `Organization.ownerUserId`.

### 4.7 Soft delete

Owner sets `status = deleted` and `deletedAt`. Customer tenant procedures then treat the organization as not found.

## 5. Data Model

Uses `Organization` and `OrganizationMember`.

Constraints:

- Unique `slug`
- Unique (`organizationId`, `userId`)
- Exactly one `owner` membership per organization

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `organization.create` | Verified | Create tenant |
| `organization.listMine` | Authenticated | List memberships |
| `organization.get` | Organization member | Get current organization |
| `organization.update` | Owner or Admin | Update name, slug, description |
| `organization.listMembers` | Organization member | List members |
| `organization.updateMemberRole` | Owner or Admin | Change Admin/Member role |
| `organization.removeMember` | Owner or Admin | Remove a member |
| `organization.leave` | Admin or Member | Leave organization |
| `organization.transferOwnership` | Owner | Transfer Owner role |
| `organization.delete` | Owner | Soft delete |

All procedures except `create` and `listMine` require `organizationSlug`.

## 7. Authorization and Tenancy

- Create requires verified email.
- Tenant reads require membership.
- Settings updates require Owner or Admin.
- Admin cannot remove Owner or another Admin. Owner can remove Admin.
- Owner cannot leave.
- Cross-tenant slugs return not found.

## 8. Frontend Design

Pages:

- `/orgs` list and create
- `/orgs/:orgSlug/settings` settings, members, leave, transfer, delete

Behavior:

- After create, navigate to `/orgs/:orgSlug`
- Organization switcher lists `organization.listMine`
- Settings forms are visible to members and editable by Owner/Admin
- Destructive actions use confirmation dialogs

## 9. Validation Rules

- Name: 2 to 80 characters
- Slug: lowercase URL-safe, unique
- Description: optional, max 500 characters
- Role updates: `admin` or `member` only

## 10. Errors

| Case | Code |
| --- | --- |
| Unverified create | `FORBIDDEN` |
| Duplicate slug | `CONFLICT` |
| Owner leave | `BAD_REQUEST` |
| Transfer to non-member | `NOT_FOUND` |
| Suspended or deleted org | `NOT_FOUND` |

## 11. Testing

- Create makes creator Owner on Free plan
- Unverified user cannot create
- Member of org A cannot read org B
- Ownership transfer swaps roles
- Soft delete blocks member access
- Removing a member cleans team, project, and task assignment data

## 12. Out of Scope

- Multiple owners
- Hard delete by Owner
- Organization logo upload

## 13. Dependencies

- Authentication and verified email
- RBAC checks
- Free plan seed
- Invitations add members after creation
