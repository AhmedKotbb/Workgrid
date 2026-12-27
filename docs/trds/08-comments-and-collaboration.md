# Comments Technical Design

## 1. Purpose

Implement task comments as defined in [PRD 08](../prds/08-comments-and-collaboration.md). MVP is basic comments. Replies, mentions, attachments, and reactions come later.

## 2. Related Documents

- [PRD 08 Comments](../prds/08-comments-and-collaboration.md)
- [TRD 07 Tasks](./07-tasks.md)
- [TRD 10 Notifications](./10-notifications.md)

## 3. Scope

MVP:

- List, create, edit own, delete own
- Owner/Admin can delete any comment

Later:

- Threaded replies
- Mentions
- Attachments
- Reactions

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `CommentService` | Comment create, edit, delete, list |
| `CommentRepository` | Comment persistence |
| `ProjectAccessService` | Task/project access and archived checks |
| `NotificationService` | Notify assignee when another user comments |

### 4.2 Create comment

1. Require project access to the task.
2. Require project not archived.
3. Save comment with author, task, project, and organization ids.
4. If the task has an assignee other than the author, create an in-app notification.

### 4.3 Edit and delete

- Author can edit and delete own comments.
- Owner and Admin can delete any comment.
- Other members cannot edit or delete someone else's comment.
- Archived projects allow read and reject writes.

## 5. Data Model

Uses `Comment`.

`parentCommentId` remains nullable and unused in MVP.

Index: `taskId`.

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `comment.listByTask` | Project access | List comments |
| `comment.create` | Project access | Add comment |
| `comment.update` | Author | Edit own comment |
| `comment.delete` | Author, Owner, or Admin | Delete comment |

All procedures require `organizationSlug`.

Later procedures: reply, mention, attachment, reaction.

## 7. Authorization and Tenancy

- Comment access follows task/project access.
- Users cannot read comments for hidden projects.
- Cross-tenant comment ids return not found.

## 8. Frontend Design

- Comment list and composer on task detail
- Edit and delete actions on own comments
- Owner/Admin see delete on any comment
- Archived projects show comments as read-only

## 9. Validation Rules

- Body: 1 to 4,000 characters

## 10. Errors

| Case | Code |
| --- | --- |
| Hidden project | `NOT_FOUND` |
| Edit someone else's comment | `FORBIDDEN` |
| Archived project write | `BAD_REQUEST` |

## 11. Testing

- Project member can comment
- Outsider cannot list comments
- Author can edit own comment
- Member cannot edit another user's comment
- Admin can delete any comment
- Archived project rejects new comments

## 12. Out of Scope for MVP

- Replies, mentions, attachments, reactions
- Real-time chat
- Rich text

## 13. Dependencies

- Tasks, projects, RBAC
- Notifications for assignee comment alerts
