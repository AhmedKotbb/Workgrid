# Teams

## 1. Overview

Teams are optional groups of organization members. Owner and Admin create teams, add or remove members, and assign teams to projects.

Projects can exist without teams. Teams help organize people, and assigning a team to a project adds the current team members as project members.

## 2. Goals

- Allow Owner and Admin to create, update, and delete teams. `MUST HAVE`
- Allow Owner and Admin to add and remove team members. `MUST HAVE`
- Allow Owner and Admin to assign and unassign teams on projects. `MUST HAVE`
- Keep teams optional for project work. `MUST HAVE`
- Keep team data isolated to the organization. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Full team management in the organization. |
| Admin | Full team management in the organization. |
| Member | Can view teams they belong to. Cannot create or manage teams. |
| Super Admin | No customer team management through organization APIs. |

## 4. Functional Requirements

1. The system shall allow Owner and Admin to create a team with a name. `MUST HAVE`
2. The system shall allow Owner and Admin to update a team name and description. `MUST HAVE`
3. The system shall allow Owner and Admin to delete a team. `MUST HAVE`
4. The system shall list teams in the current organization for Owner and Admin. `MUST HAVE`
5. The system shall allow a Member to list teams they belong to. `MUST HAVE`
6. The system shall allow Owner and Admin to add an organization member to a team. `MUST HAVE`
7. The system shall allow Owner and Admin to remove a member from a team. `MUST HAVE`
8. The system shall allow Owner and Admin to assign a team to a project. `MUST HAVE`
9. The system shall allow Owner and Admin to unassign a team from a project. `MUST HAVE`
10. The system shall add current team members as project members when a team is assigned to a project. `MUST HAVE`
11. The system shall allow a project to have zero or more teams. `MUST HAVE`
12. The system shall keep existing project memberships when a team is unassigned. `MUST HAVE`
13. The system shall automatically add new team members to projects already assigned to that team. `SHOULD HAVE`

## 5. Business Rules

1. Teams are tenant-owned.
2. Team name is required, unique within the organization, and 2 to 80 characters.
3. Team description is optional and limited to 500 characters.
4. Only organization members can be added to a team.
5. A user cannot be added to the same team twice.
6. Members cannot create, rename, delete, or staff teams.
7. Deleting a team removes team memberships and project-team assignments. It does not delete projects or project memberships.
8. Assigning a team to a project requires both records to belong to the current organization.
9. Assigning a team adds each current team member as a project member if they are not already a project member.
10. Unassigning a team does not remove project members in MVP.
11. Later team membership changes do not automatically change project membership in MVP.
12. A project can be assigned to multiple teams.
13. Teams are optional. A project with no teams is valid.
14. Removing a user from the organization also removes them from all teams in that organization.
15. Suspended or deleted organizations block team actions.

## 6. User Stories

- As an Admin, I want to create a team, so that I can group people who work together.
- As an Admin, I want to add members to a team, so that the team reflects the real group.
- As an Admin, I want to assign a team to a project, so that those people get project access.
- As a Member, I want to see the teams I belong to, so that I know how I am grouped.
- As an Owner, I want projects to work without teams, so that small organizations can start quickly.

## 7. Acceptance Criteria

1. **Create team**
   - Given an Admin
   - When they create a team named `Engineering`
   - Then the team is stored in the current organization.

2. **Member cannot create team**
   - Given a Member
   - When they try to create a team
   - Then the request is denied.

3. **Add team member**
   - Given an Admin and an organization member
   - When the Admin adds that member to a team
   - Then the member appears in the team member list.

4. **Assign team to project**
   - Given a team with two members and a project that does not include them
   - When an Admin assigns the team to the project
   - Then both team members become project members.

5. **Unassign team**
   - Given a team assigned to a project
   - When an Admin unassigns the team
   - Then the project-team assignment is removed and existing project members remain.

6. **Tenant isolation**
   - Given a team in Organization A
   - When a user in Organization B requests that team
   - Then the request is denied.

## 8. Data Requirements

**Team** (tenant-owned)

- Unique identifier
- Organization identifier
- Name
- Description
- Created timestamp
- Updated timestamp

**Team membership** (tenant-owned)

- Team identifier
- User identifier
- Organization identifier
- Added timestamp

**Project-team assignment** (tenant-owned)

- Project identifier
- Team identifier
- Organization identifier
- Assigned timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Create team | Create a team in the current organization. |
| List teams | Return teams visible to the current user. |
| Get team | Return team details and members. |
| Update team | Update team name or description. |
| Delete team | Delete a team and its memberships. |
| Add team member | Add an organization member to a team. |
| Remove team member | Remove a member from a team. |
| Assign team to project | Link a team to a project and add current team members to the project. |
| Unassign team from project | Remove the team-project link. |
| List project teams | Return teams assigned to a project. |

## 10. Security & Authorization

- Team APIs require authentication and membership in the current organization.
- Create, update, delete, staffing, and project assignment require Owner or Admin.
- Members can view only teams they belong to.
- Team, member, and project identifiers must belong to the current organization.
- Team APIs must not return teams from another tenant.

## 11. Out of Scope

- Nested teams
- Team leads or team-level roles
- Automatic project membership sync after MVP team changes, except as a SHOULD HAVE
- Using teams as a replacement for project membership

## 12. Dependencies

- [02-organizations.md](./02-organizations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [06-projects.md](./06-projects.md)
