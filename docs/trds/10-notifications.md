# Notifications Technical Design

## 1. Purpose

Implement in-app notifications as defined in [PRD 10](../prds/10-notifications.md). Email notifications, preferences, and reminders come later.

## 2. Related Documents

- [PRD 10 Notifications](../prds/10-notifications.md)
- [TRD 03 Invitations](./03-organization-invitations.md)
- [TRD 07 Tasks](./07-tasks.md)
- [TRD 08 Comments](./08-comments-and-collaboration.md)

## 3. Scope

MVP in-app events:

- Task assigned
- Added to project
- Organization invitation received, if the invitee already has an account
- Comment added on a task assigned to the user

Later:

- Email notifications
- Preferences
- Mentions
- Reminders
- Invitation accept/reject notices

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `NotificationService` | Create and read notifications |
| `NotificationRepository` | Notification persistence |

Feature services call `NotificationService` after successful writes. Notification creation is internal, not a public create procedure.

### 4.2 Creation rules

- Do not notify the actor of their own action
- Store `recipientUserId` and, for tenant events, `organizationId`
- Invitation in-app notification is created only when a user with that email already exists
- Invitation email is still sent by `InvitationService`

### 4.3 Read rules

- Users list only their own notifications
- Newest first
- Unread count is a separate query or included in list metadata

## 5. Data Model

Uses `Notification`.

Index: (`recipientUserId`, `isRead`, `createdAt`).

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `notification.list` | Authenticated | List current user notifications |
| `notification.unreadCount` | Authenticated | Return unread count |
| `notification.markRead` | Authenticated | Mark one notification read |
| `notification.markAllRead` | Authenticated | Mark all current user notifications read |

`notification.list` may accept optional `organizationSlug` to filter tenant notifications. Platform invitation notifications remain visible without an organization.

## 7. Authorization and Tenancy

- Users can read and update only their own notifications.
- Payloads must not include data from organizations the user cannot access.
- Marking another user's notification returns not found.

## 8. Frontend Design

- Header unread badge from `notification.unreadCount`
- `/orgs/:orgSlug/notifications` list
- Clicking a notification marks it read and navigates to the related project, task, or invitation
- Mark all read action

## 9. Validation Rules

- Notification id required for mark read
- List pagination optional; default page size 20

## 10. Errors

| Case | Code |
| --- | --- |
| Missing session | `UNAUTHORIZED` |
| Other user's notification | `NOT_FOUND` |

## 11. Testing

- Assignment creates notification for assignee
- Self-assignment creates no notification
- User A cannot mark User B's notification read
- Comment by assignee creates no self notification
- Existing user receives in-app invitation notification

## 12. Out of Scope for MVP

- Email notifications beyond account and invitation emails
- Preferences
- Reminders
- Push or SMS

## 13. Dependencies

- Auth, invitations, projects, tasks, comments
