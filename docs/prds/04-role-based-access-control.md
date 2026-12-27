# Role-Based Access Control

## 1. Overview

Workgrid uses two permission layers:

- **Platform permissions** belong to Super Admin and control the Workgrid platform.
- **Organization permissions** belong to Owner, Admin, and Member and control one tenant.

A user can have different organization roles in different organizations. Super Admin is not an organization role.

This document is the source of truth for authorization. Other PRDs should reference it instead of inventing new roles.

## 2. Goals

- Define Owner, Admin, and Member permissions. `MUST HAVE`
- Keep Super Admin permissions separate from organization roles. `MUST HAVE`
- Enforce authorization on every tenant action. `MUST HAVE`
- Allow Owner and Admin to assign Admin or Member roles. `MUST HAVE`
- Deny access when the user is not a member of the current organization. `MUST HAVE`

## 3. User Roles

| Role | Layer | Summary |
| --- | --- | --- |
| Guest | Platform | No organization access. |
| Authenticated user | Platform | Can manage own account. Organization access requires membership. |
| Member | Organization | Can create projects and work on projects they belong to. |
| Admin | Organization | Can manage members, invitations, teams, projects, and settings. |
| Owner | Organization | Full organization control, including billing, ownership transfer, and deletion. |
| Super Admin | Platform | Can manage organizations, users, and platform settings. |

## 4. Functional Requirements

1. The system shall store one organization role per membership. `MUST HAVE`
2. The system shall authorize tenant actions using the role in the current organization. `MUST HAVE`
3. The system shall deny tenant actions when the user is not a member of the current organization. `MUST HAVE`
4. The system shall allow Owner to perform every organization action. `MUST HAVE`
5. The system shall allow Admin to manage members, invitations, teams, projects, and settings. `MUST HAVE`
6. The system shall prevent Admin from transferring ownership, deleting the organization, or managing billing. `MUST HAVE`
7. The system shall allow Member to create projects and work on projects they belong to. `MUST HAVE`
8. The system shall allow Owner and Admin to see all projects in the organization. `MUST HAVE`
9. The system shall hide a project from Members who are not project members. `MUST HAVE`
10. The system shall allow Owner and Admin to assign Admin or Member roles. `MUST HAVE`
11. The system shall prevent any organization role from granting Super Admin. `MUST HAVE`
12. The system shall return a forbidden error when an authenticated user lacks permission. `MUST HAVE`
13. The system shall expose the current user's role in the current organization to the client. `MUST HAVE`

## 5. Business Rules

### 5.1 Organization permission matrix

| Action | Owner | Admin | Member |
| --- | --- | --- | --- |
| View organization settings | Yes | Yes | Yes |
| Update organization settings | Yes | Yes | No |
| View members | Yes | Yes | Yes |
| Invite members | Yes | Yes | No |
| Resend or revoke invitations | Yes | Yes | No |
| Change Admin or Member roles | Yes | Yes | No |
| Remove Member | Yes | Yes | No |
| Remove Admin | Yes | No | No |
| Leave organization | No | Yes | Yes |
| Transfer ownership | Yes | No | No |
| Manage billing | Yes | No | No |
| Soft-delete organization | Yes | No | No |
| Create or manage teams | Yes | Yes | No |
| Create project | Yes | Yes | Yes |
| View all projects | Yes | Yes | No |
| View a project as a project member | Yes | Yes | Yes |
| Update or archive any project | Yes | Yes | No |
| Update or archive a project as creator who is still a project member | Yes | Yes | Yes |
| Permanently delete an archived project | Yes | Yes | No |
| Manage project members | Yes | Yes | Project creator if still a project member |
| Create, edit, assign tasks in a project they can access | Yes | Yes | Yes, if project member |
| Delete a task | Yes | Yes | Only if they created the task and are a project member |
| Comment on a task | Yes | Yes | Yes, if project member |
| Delete any comment | Yes | Yes | No |
| View organization dashboard | Yes | Yes | No |
| View organization audit logs | Yes | Yes | No |

### 5.2 Additional rules

1. Authorization is evaluated in the current organization only.
2. A user's role in Organization A has no effect in Organization B.
3. Owner is unique. Role assignment cannot create a second Owner. Ownership changes only through transfer.
4. Admin cannot demote, remove, or transfer the Owner.
5. Project membership is required for Member access to project work. Owner and Admin can open any project in the organization, including projects they are not members of.
6. When Owner or Admin opens a project they are not a member of, they can view and manage it because of organization role.
7. Suspended or deleted organizations deny all member actions.
8. Super Admin platform actions do not require organization membership.
9. Super Admin does not automatically become a member of customer organizations.
10. Missing permission returns forbidden. Missing or cross-tenant resources return not found.

## 6. User Stories

- As an Owner, I want full control of my organization, so that I can manage billing, ownership, and deletion.
- As an Admin, I want to manage members and projects, so that I can run the workspace without owning it.
- As a Member, I want to work on my projects, so that I can complete assigned work.
- As a Member, I want private projects hidden from me, so that I only see work I am part of.
- As a Super Admin, I want platform permissions that are separate from customer roles, so that I can operate Workgrid without joining every organization.

## 7. Acceptance Criteria

1. **Member cannot invite**
   - Given a Member
   - When they try to create an invitation
   - Then the system returns forbidden.

2. **Admin cannot manage billing**
   - Given an Admin
   - When they try to change the organization plan
   - Then the system returns forbidden.

3. **Admin cannot delete organization**
   - Given an Admin
   - When they try to delete the organization
   - Then the system returns forbidden.

4. **Project isolation for Members**
   - Given a Member who is not a project member
   - When they open that project
   - Then the system returns not found.

5. **Owner can view any project**
   - Given an Owner who is not a project member
   - When they open a project in their organization
   - Then the project is returned.

6. **Cross-organization role**
   - Given a user who is Owner in Organization A and Member in Organization B
   - When they switch to Organization B
   - Then Owner actions are denied.

7. **Role assignment**
   - Given an Admin
   - When they change a Member to Admin
   - Then the target user receives Admin permissions in that organization only.

## 8. Data Requirements

**Organization membership** (tenant-owned)

- Organization identifier
- User identifier
- Role: `owner`, `admin`, `member`

**Project membership** (tenant-owned)

- Project identifier
- User identifier
- Organization identifier

**Super Admin flag** (platform-level)

- User identifier
- Super Admin flag

No custom permission records are required in MVP. Permissions are derived from role.

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Get current membership | Return the user's role in the current organization. |
| Update member role | Assign Admin or Member. |
| Authorization check | Internal check used by every tenant API. |

Most authorization is enforced inside feature APIs rather than through a public permission editor.

## 10. Security & Authorization

- Every tenant API must check authentication, current organization membership, organization status, and role.
- Client-side hiding of buttons is not sufficient. The server must enforce the matrix.
- Identifiers from another organization must not bypass membership checks.
- Super Admin APIs must check the platform Super Admin flag.
- Organization APIs must not treat Super Admin as Owner unless a dedicated platform endpoint is used.

## 11. Out of Scope

- Custom roles
- Per-project roles such as Project Admin
- Attribute-based access control
- Permission groups
- Sharing projects outside the organization

## 12. Dependencies

- [01-authentication.md](./01-authentication.md)
- [02-organizations.md](./02-organizations.md)
- Used by invitations, teams, projects, tasks, comments, billing, and dashboards
- Platform permissions: [14-super-admin.md](./14-super-admin.md)
