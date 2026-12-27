# Comments & Collaboration

## 1. Overview

Comments let project members discuss a task. MVP includes basic task comments. Threaded replies, mentions, attachments, and reactions come later.

All collaboration records are tenant-owned and belong to a task in one project.

## 2. Goals

- Allow project members to comment on tasks. `MUST HAVE`
- Allow authors to edit and delete their own comments. `MUST HAVE`
- Allow Owner and Admin to delete any comment in the organization. `MUST HAVE`
- Support threaded replies. `SHOULD HAVE`
- Support mentions of project members. `SHOULD HAVE`
- Support comment attachments. `SHOULD HAVE`
- Support comment reactions. `NICE TO HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can read and comment on tasks in any organization project, and can delete any comment. |
| Admin | Same as Owner for comments. |
| Project member | Can read, create, edit own comments, and delete own comments. |
| Comment author | Can edit and delete their own comments. |
| Super Admin | No customer comment management through organization APIs. |

## 4. Functional Requirements

1. The system shall allow a user who can access a task to list its comments. `MUST HAVE`
2. The system shall allow a user who can access a task to add a comment. `MUST HAVE`
3. The system shall allow a comment author to edit their own comment. `MUST HAVE`
4. The system shall allow a comment author to delete their own comment. `MUST HAVE`
5. The system shall allow Owner and Admin to delete any comment in the organization. `MUST HAVE`
6. The system shall show comment author, body, and timestamps. `MUST HAVE`
7. The system shall prevent comments on tasks in archived projects. `MUST HAVE`
8. The system shall allow a reply to an existing comment. `SHOULD HAVE`
9. The system shall allow a comment to mention project members. `SHOULD HAVE`
10. The system shall notify mentioned users. `SHOULD HAVE`
11. The system shall allow file attachments on comments. `SHOULD HAVE`
12. The system shall allow emoji reactions on comments. `NICE TO HAVE`

## 5. Business Rules

1. Comments are tenant-owned and belong to one task, one project, and one organization.
2. Comment body is required and must be 1 to 4,000 characters.
3. Only users who can access the task can read or write comments.
4. Members who cannot see the project cannot see its comments.
5. Authors can edit their own comments. Edited comments keep the original created time and store an updated time.
6. Authors can delete their own comments.
7. Owner and Admin can delete any comment in the organization.
8. Other project members cannot edit or delete someone else's comment.
9. Deleting a comment in MVP removes that comment. When replies exist, deleting a parent comment also deletes its replies.
10. Archived projects are read-only. Comments can be read but not added, edited, or deleted until restore. Owner and Admin also cannot add comments on archived projects.
11. Replies are one level deep in SHOULD HAVE. A reply cannot have its own replies.
12. Mentions can target only members of the same project.
13. Attachments belong to a comment and inherit the comment's tenant and task.
14. Attachment types allowed later: images, PDF, and common office files. Maximum size 10 MB per file.
15. Reactions are unique per user, comment, and emoji.
16. Removing a user from a project does not delete their existing comments. The comments remain with the original author name.

## 6. User Stories

- As a project member, I want to comment on a task, so that I can discuss the work.
- As a comment author, I want to edit my comment, so that I can correct a mistake.
- As a comment author, I want to delete my comment, so that I can remove a note I no longer want.
- As an Admin, I want to delete an inappropriate comment, so that project discussion stays usable.
- As a project member, I want to reply to a comment, so that discussion stays grouped.
- As a project member, I want to mention a teammate, so that they notice the comment.

## 7. Acceptance Criteria

1. **Create comment**
   - Given a project member and a task in an active project
   - When they submit a valid comment
   - Then the comment is saved on that task.

2. **Outsider block**
   - Given a Member who cannot see the project
   - When they try to list or add comments
   - Then the request is denied.

3. **Edit own comment**
   - Given a comment author
   - When they update the comment body
   - Then the new body is saved and the comment is marked edited.

4. **Edit others' comment block**
   - Given a project member who is not the author, Owner, or Admin
   - When they try to edit another user's comment
   - Then the request is denied.

5. **Admin delete**
   - Given an Admin and a comment in the organization
   - When the Admin deletes the comment
   - Then the comment is removed.

6. **Archived project**
   - Given an archived project
   - When a user tries to add a comment
   - Then the request is rejected.

7. **Mention**
   - Given threaded comments and mentions are enabled
   - When a project member mentions another project member
   - Then the mentioned user receives a notification.

## 8. Data Requirements

**Comment** (tenant-owned)

- Unique identifier
- Organization identifier
- Project identifier
- Task identifier
- Parent comment identifier, empty for top-level comments
- Author user identifier
- Body
- Created timestamp
- Updated timestamp

**Comment mention** (tenant-owned, SHOULD HAVE)

- Comment identifier
- Mentioned user identifier
- Organization identifier

**Attachment** (tenant-owned, SHOULD HAVE)

- Unique identifier
- Organization identifier
- Comment identifier
- File name
- File type
- File size
- Storage key
- Uploaded by user identifier
- Created timestamp

**Reaction** (tenant-owned, NICE TO HAVE)

- Comment identifier
- User identifier
- Emoji
- Organization identifier

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| List task comments | Return comments for a task. |
| Create comment | Add a comment to a task. |
| Update comment | Edit a comment body. |
| Delete comment | Delete a comment. |
| Reply to comment | Add a threaded reply. SHOULD HAVE |
| Upload attachment | Attach a file to a comment. SHOULD HAVE |
| Delete attachment | Remove a comment attachment. SHOULD HAVE |
| Add reaction | Add an emoji reaction. NICE TO HAVE |
| Remove reaction | Remove an emoji reaction. NICE TO HAVE |

## 10. Security & Authorization

- Comment APIs require task access in the current organization.
- Users can edit only their own comments.
- Delete is limited to the author, Owner, or Admin.
- Attachment downloads must check the same task access as the comment.
- Comment and attachment identifiers from another tenant return not found.
- Mention targets must be project members in the same organization.

## 11. Out of Scope

- Real-time chat
- Comment editing by Admin
- Rich text beyond plain text and mentions
- Public comment links
- Voice or video comments

## 12. Dependencies

- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [06-projects.md](./06-projects.md)
- [07-tasks.md](./07-tasks.md)
- Mention and comment notifications: [10-notifications.md](./10-notifications.md)
- Comment activity: [11-activity-and-audit-logs.md](./11-activity-and-audit-logs.md)
