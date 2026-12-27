# Organizations

## 1. Overview

Organizations are the tenants in Workgrid. Each organization has isolated members, settings, teams, projects, tasks, and subscription state.

A verified user can create an organization and becomes its Owner. A user can belong to many organizations and switch the current organization while working.

Invitations are defined in [03-organization-invitations.md](./03-organization-invitations.md). Roles are defined in [04-role-based-access-control.md](./04-role-based-access-control.md).

## 2. Goals

- Allow a verified user to create an organization. `MUST HAVE`
- Keep each organization's data isolated. `MUST HAVE`
- Allow members to view and switch organizations. `MUST HAVE`
- Allow Owner and Admin to update organization settings. `MUST HAVE`
- Allow Owner and Admin to view members and change Member or Admin roles. `MUST HAVE`
- Allow Admin and Member to leave an organization. `MUST HAVE`
- Allow the Owner to transfer ownership. `MUST HAVE`
- Allow the Owner to soft-delete the organization. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Verified user | Can create an organization and becomes Owner. |
| Member | Can view the organization, switch to it, and leave it. |
| Admin | Can update settings, view members, change Member and Admin roles, remove Members, and leave. |
| Owner | Has Admin access, plus ownership transfer, billing access, and organization deletion. |
| Super Admin | Can view, suspend, restore, and inspect organizations from the platform area. See [14-super-admin.md](./14-super-admin.md). |

Unverified users cannot create or join an organization.

## 4. Functional Requirements

1. The system shall allow a verified user to create an organization with a name. `MUST HAVE`
2. The system shall make the creator the Owner of the new organization. `MUST HAVE`
3. The system shall assign the Free plan to a new organization. `MUST HAVE`
4. The system shall generate a unique slug for each organization. `MUST HAVE`
5. The system shall list organizations the current user belongs to. `MUST HAVE`
6. The system shall allow a member to switch the current organization. `MUST HAVE`
7. The system shall scope tenant data to the current organization. `MUST HAVE`
8. The system shall allow Owner and Admin to update organization name and slug. `MUST HAVE`
9. The system shall allow members to view organization settings. `MUST HAVE`
10. The system shall list organization members with name, email, and role. `MUST HAVE`
11. The system shall allow Owner and Admin to change a member's role between Admin and Member. `MUST HAVE`
12. The system shall allow Owner and Admin to remove a Member. `MUST HAVE`
13. The system shall allow Owner to remove an Admin. `MUST HAVE`
14. The system shall allow Admin and Member to leave the organization. `MUST HAVE`
15. The system shall allow the Owner to transfer ownership to an Admin or Member. `MUST HAVE`
16. The system shall allow the Owner to soft-delete the organization. `MUST HAVE`
17. The system shall block access to suspended or deleted organizations. `MUST HAVE`
18. The system shall allow Owner and Admin to set an optional organization description. `SHOULD HAVE`
19. The system shall allow Owner and Admin to upload an organization logo. `NICE TO HAVE`

## 5. Business Rules

1. Organization name is required and must be 2 to 80 characters.
2. Slug is unique, lowercase, and URL-safe. If the user does not provide a slug, the system generates one from the name.
3. The creator becomes the only Owner.
4. An organization has exactly one Owner.
5. A user can belong to many organizations with a different role in each.
6. A user cannot have two memberships in the same organization.
7. Creating an organization requires a verified email.
8. The current organization must be one the user belongs to.
9. If the user has no current organization, the system asks them to create or select one.
10. Admin can promote a Member to Admin and demote an Admin to Member.
11. Admin cannot change the Owner's role, remove the Owner, or transfer ownership.
12. Owner cannot leave until ownership is transferred.
13. Ownership can be transferred only to an existing Admin or Member of the same organization.
14. After transfer, the previous Owner becomes Admin.
15. Removing a member also removes that user from teams and projects in the organization.
16. Leaving an organization has the same team and project cleanup as removal.
17. Soft delete marks the organization as `deleted`. Members cannot access it. Data is retained.
18. Super Admin can restore a soft-deleted organization. See [14-super-admin.md](./14-super-admin.md).
19. Suspended organizations keep their data, but members cannot access them.
20. Free plan member limits are enforced when adding members. See [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md).
21. Organization records are tenant-owned. Membership records are tenant-owned.

## 6. User Stories

- As a verified user, I want to create an organization, so that my team has a private workspace.
- As a member of several organizations, I want to switch the current organization, so that I can work in the right tenant.
- As an Admin, I want to update the organization name, so that members see the correct workspace name.
- As an Owner, I want to transfer ownership, so that another person can take full control.
- As a Member, I want to leave an organization, so that I can stop participating in that workspace.
- As an Owner, I want to delete the organization, so that the workspace is no longer available to members.

## 7. Acceptance Criteria

1. **Create organization**
   - Given a verified logged-in user
   - When they create an organization with a valid name
   - Then the organization is created on the Free plan, the user is Owner, and the organization becomes current.

2. **Unverified create block**
   - Given a logged-in unverified user
   - When they try to create an organization
   - Then the request is rejected.

3. **Switch organization**
   - Given a user who belongs to Organization A and Organization B
   - When they switch to Organization B
   - Then later tenant requests return only Organization B data.

4. **Isolation**
   - Given a member of Organization A
   - When they request a project that belongs to Organization B
   - Then the request is denied.

5. **Transfer ownership**
   - Given the Owner and a Member of the same organization
   - When the Owner transfers ownership to that Member
   - Then the Member becomes Owner and the previous Owner becomes Admin.

6. **Owner leave block**
   - Given the Owner
   - When they try to leave the organization
   - Then the request is rejected until ownership is transferred.

7. **Soft delete**
   - Given the Owner
   - When they delete the organization
   - Then the organization status becomes `deleted` and members can no longer open it.

## 8. Data Requirements

**Organization** (tenant-owned)

- Unique identifier
- Name
- Slug
- Description
- Status: `active`, `suspended`, `deleted`
- Owner user identifier
- Plan identifier
- Created timestamp
- Updated timestamp
- Deleted timestamp

**Organization membership** (tenant-owned)

- Unique identifier
- Organization identifier
- User identifier
- Role: `owner`, `admin`, `member`
- Joined timestamp

**User current organization** (platform-level preference)

- User identifier
- Current organization identifier

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Create organization | Create a tenant and make the creator Owner. |
| List my organizations | Return organizations the current user belongs to. |
| Get organization | Return current organization details. |
| Update organization | Update name, slug, and description. |
| Switch organization | Set the current organization. |
| List members | Return members of the current organization. |
| Update member role | Change a member between Admin and Member. |
| Remove member | Remove a member from the organization. |
| Leave organization | Remove the current user's membership. |
| Transfer ownership | Move Owner role to another member. |
| Delete organization | Soft-delete the organization. |

## 10. Security & Authorization

- All organization APIs require authentication.
- Create organization requires a verified email.
- Tenant APIs require membership in the current organization.
- Organization data from another tenant must not be returned, even if the user knows the identifier.
- Settings updates require Owner or Admin.
- Role changes follow [04-role-based-access-control.md](./04-role-based-access-control.md).
- Billing changes are Owner-only and defined in [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md).
- Super Admin access uses platform permissions, not organization membership.

## 11. Out of Scope

- Multiple Owners
- Custom roles
- Organization discovery or public directories
- Hard delete of organization data by the Owner
- Cross-organization projects or tasks

## 12. Dependencies

- [01-authentication.md](./01-authentication.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)
- Invitations add members after organization creation: [03-organization-invitations.md](./03-organization-invitations.md)
