# Projects

## 1. Overview

Projects are tenant-owned workspaces inside an organization. They contain members, tasks, labels, and project views.

Owner, Admin, and Member can create projects. The creator becomes a project member. Project members can see a project. Organization Owner and Admin can see every project in the organization.

Projects can be updated, archived, and later permanently deleted. Teams are optional and defined in [05-teams.md](./05-teams.md).

## 2. Goals

- Allow authorized users to create and update projects. `MUST HAVE`
- Manage project members. `MUST HAVE`
- Track project status, priority, and deadline. `MUST HAVE`
- Archive projects and permanently delete archived projects. `MUST HAVE`
- Enforce project visibility and tenant isolation. `MUST HAVE`
- Enforce Free plan project limits. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can see and manage all projects in the organization. |
| Admin | Can see and manage all projects in the organization. |
| Member | Can create a project, and can see or work on projects they belong to. |
| Project member | Can view the project and work on its tasks. |
| Project creator | Can update the project and manage its members while they remain a project member. |
| Super Admin | No customer project management through organization APIs. |

## 4. Functional Requirements

1. The system shall allow Owner, Admin, and Member to create a project. `MUST HAVE`
2. The system shall add the creator as a project member. `MUST HAVE`
3. The system shall list projects the current user is allowed to see. `MUST HAVE`
4. The system shall allow authorized users to view project details. `MUST HAVE`
5. The system shall allow authorized users to update project name, description, status, priority, and deadline. `MUST HAVE`
6. The system shall allow authorized users to add organization members to a project. `MUST HAVE`
7. The system shall allow authorized users to remove project members. `MUST HAVE`
8. The system shall allow authorized users to archive a project. `MUST HAVE`
9. The system shall allow authorized users to restore an archived project. `MUST HAVE`
10. The system shall allow Owner and Admin to permanently delete an archived project. `MUST HAVE`
11. The system shall hide archived projects from default project lists. `MUST HAVE`
12. The system shall reject project creation when the Free plan project limit is reached. `MUST HAVE`
13. The system shall support optional project start date. `SHOULD HAVE`
14. The system shall allow filtering projects by status and priority. `SHOULD HAVE`

## 5. Business Rules

1. Projects are tenant-owned and belong to exactly one organization.
2. Project name is required and must be 2 to 120 characters.
3. Description is optional and limited to 2,000 characters.
4. Default status is `planning`.
5. Allowed statuses: `planning`, `active`, `on_hold`, `completed`.
6. Default priority is `medium`.
7. Allowed priorities: `low`, `medium`, `high`, `urgent`.
8. Deadline is optional. If both start date and deadline exist, deadline cannot be earlier than start date.
9. The creator is added as a project member.
10. Project members must already be members of the same organization.
11. A user cannot be added to the same project twice.
12. Member visibility: a Member sees a project only if they are a project member.
13. Owner and Admin can see every project in the organization, including projects they are not members of.
14. Update, archive, restore, and member management are allowed for Owner, Admin, and the project creator while the creator is still a project member.
15. Other project members can work on tasks but cannot change project settings or membership.
16. Permanent delete is allowed only for archived projects and only by Owner or Admin.
17. Permanent delete removes the project, its memberships, tasks, subtasks, labels, comments, and related project data.
18. Archived projects are read-only except for restore and permanent delete.
19. Free plan allows 3 projects. Archived projects still count toward the limit. Permanently deleted projects do not.
20. If a Pro organization downgrades while over the Free project limit, existing projects remain and new project creation is blocked.
21. Removing a user from the organization removes them from all projects in that organization.
22. A project can exist with no teams.
23. Assigning a team to a project follows [05-teams.md](./05-teams.md).

## 6. User Stories

- As a Member, I want to create a project, so that I can organize related work.
- As a project member, I want to open my project, so that I can see its tasks.
- As a project creator, I want to add teammates to the project, so that they can collaborate.
- As an Admin, I want to see every project, so that I can oversee organization work.
- As an Owner, I want to archive a finished project, so that it leaves the active list without being destroyed.
- As an Admin, I want to permanently delete an archived project, so that unused work can be removed.

## 7. Acceptance Criteria

1. **Create project**
   - Given a Member in an organization below the project limit
   - When they create a project
   - Then the project is created in the current organization and the Member is a project member.

2. **Member visibility**
   - Given a Member who is not a project member
   - When they open that project
   - Then the system returns not found.

3. **Admin visibility**
   - Given an Admin who is not a project member
   - When they open a project in the organization
   - Then the project is returned.

4. **Add project member**
   - Given a project creator and an organization member
   - When the creator adds that member to the project
   - Then the member can open the project.

5. **Archive**
   - Given an active project
   - When an authorized user archives it
   - Then the project is hidden from the default list and becomes read-only.

6. **Permanent delete**
   - Given an archived project
   - When an Admin permanently deletes it
   - Then the project and its tasks are removed.

7. **Delete active project block**
   - Given an active project
   - When an Admin tries to permanently delete it
   - Then the request is rejected until the project is archived.

8. **Free limit**
   - Given a Free organization with 3 projects
   - When a user tries to create another project
   - Then creation is blocked.

## 8. Data Requirements

**Project** (tenant-owned)

- Unique identifier
- Organization identifier
- Name
- Description
- Status
- Priority
- Start date
- Deadline
- Archived flag
- Archived timestamp
- Created by user identifier
- Created timestamp
- Updated timestamp

**Project membership** (tenant-owned)

- Project identifier
- User identifier
- Organization identifier
- Added timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Create project | Create a project and add the creator as a member. |
| List projects | Return projects visible to the current user. |
| Get project | Return project details if the user can see it. |
| Update project | Update project fields. |
| Archive project | Mark a project as archived. |
| Restore project | Return an archived project to active lists. |
| Delete project | Permanently delete an archived project. |
| List project members | Return members of a project. |
| Add project member | Add an organization member to a project. |
| Remove project member | Remove a member from a project. |
| List archived projects | Return archived projects the user can see. |

## 10. Security & Authorization

- Project APIs require authentication and membership in the current organization.
- Project reads must enforce visibility rules from this document and [04-role-based-access-control.md](./04-role-based-access-control.md).
- Project identifiers from another organization must return not found.
- Member management cannot add users from another organization.
- Permanent delete requires Owner or Admin and an archived project.

## 11. Out of Scope

- Project templates
- Public projects
- Cross-organization projects
- Custom project statuses
- Project-level roles
- File storage at project level

## 12. Dependencies

- [02-organizations.md](./02-organizations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [05-teams.md](./05-teams.md)
- [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)
- Tasks belong to projects: [07-tasks.md](./07-tasks.md)
