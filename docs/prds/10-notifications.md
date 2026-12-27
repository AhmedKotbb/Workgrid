# Notifications

## 1. Overview

Notifications tell users about important events. MVP includes in-app notifications. Email notifications, preferences, and task reminders come later.

Notifications can be platform-level, such as email verification, or tenant-related, such as task assignment. Tenant-related notifications always store the organization identifier.

## 2. Goals

- Create in-app notifications for core events. `MUST HAVE`
- Allow users to list, read, and mark notifications as read. `MUST HAVE`
- Send email notifications for selected events. `SHOULD HAVE`
- Allow users to manage notification preferences. `SHOULD HAVE`
- Send task due-date reminders. `SHOULD HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Authenticated user | Can view and update only their own notifications and preferences. |
| Organization member | Receives tenant notifications for events they are allowed to know about. |
| Super Admin | Receives platform notifications related to Super Admin work, not customer task noise. |

## 4. Functional Requirements

1. The system shall create an in-app notification when a user is assigned a task. `MUST HAVE`
2. The system shall create an in-app notification when a user is added to a project. `MUST HAVE`
3. The system shall create an in-app notification when a user receives an organization invitation. `MUST HAVE`
4. The system shall create an in-app notification when a comment is added to a task assigned to the user. `MUST HAVE`
5. The system shall list the current user's in-app notifications, newest first. `MUST HAVE`
6. The system shall show an unread notification count. `MUST HAVE`
7. The system shall allow the user to mark one notification as read. `MUST HAVE`
8. The system shall allow the user to mark all notifications as read. `MUST HAVE`
9. The system shall not notify a user about their own action. `MUST HAVE`
10. The system shall send email for invitations, assignment, and password or verification messages. `SHOULD HAVE`
11. The system shall notify mentioned users. `SHOULD HAVE`
12. The system shall notify Owner and Admin in-app when an invitation is accepted or rejected. `SHOULD HAVE`
13. The system shall allow users to enable or disable email and in-app notification types. `SHOULD HAVE`
14. The system shall send a reminder 24 hours before a task due date. `SHOULD HAVE`
15. The system shall send a reminder when a task becomes overdue. `SHOULD HAVE`
16. The system shall group repeated comment notifications on the same task. `NICE TO HAVE`

## 5. Business Rules

1. In-app notifications belong to one recipient user.
2. Tenant-related notifications store organization identifier and, when relevant, project and task identifiers.
3. Users see only their own notifications.
4. A notification is created only if the recipient can still access the related organization or invitation.
5. Users are not notified of actions they performed themselves.
6. Invitation emails are sent even if the invitee has no account yet. In-app invitation notifications are created only after the invitee has an account.
7. When an invitation is accepted or rejected, Owner and Admin of that organization receive an in-app notification. This is SHOULD HAVE.
8. Assignment notifications go to the new assignee.
9. Unassignment does not require a notification in MVP.
10. Comment notifications go to the task assignee when someone else comments.
11. If the commenter is the assignee, no comment notification is sent.
12. Mention notifications are SHOULD HAVE and go to mentioned project members.
13. Preferences default to all MVP in-app notifications enabled.
14. Email verification and password reset emails are required account emails and cannot be disabled.
15. Reminders are sent only for tasks that are not Done and have a due date.
16. Reminders go to the assignee. If the task is unassigned, no reminder is sent.
17. Suspended or deleted organizations stop new tenant notifications for members.
18. Reading a notification does not change the related task or invitation.

## 6. User Stories

- As an assignee, I want an in-app notification when a task is assigned to me, so that I know I have new work.
- As a project member, I want a notification when I am added to a project, so that I can open the new work.
- As a user, I want to see unread notifications, so that I can catch up on important events.
- As a user, I want to mark notifications as read, so that the unread count stays accurate.
- As an assignee, I want a reminder before a due date, so that I can finish work on time.
- As a user, I want to turn off some email notifications, so that my inbox stays manageable.

## 7. Acceptance Criteria

1. **Assignment notification**
   - Given a project member assigns a task to another project member
   - When the assignment is saved
   - Then the assignee receives an unread in-app notification.

2. **Self-action**
   - Given a user assigns a task to themselves
   - When the assignment is saved
   - Then no assignment notification is created.

3. **List notifications**
   - Given a user with notifications
   - When they open the notification list
   - Then only their notifications are returned, newest first.

4. **Mark as read**
   - Given an unread notification
   - When the user marks it as read
   - Then the unread count decreases by one.

5. **Invitation notification**
   - Given an existing verified user invited to an organization
   - When the invitation is created
   - Then the invitee receives an in-app notification and an invitation email.

6. **Reminder**
   - Given reminders are enabled and a task is due in 24 hours and is not Done
   - When the reminder job runs
   - Then the assignee receives a reminder.

7. **Cross-user block**
   - Given User A
   - When User A tries to mark User B's notification as read
   - Then the request is denied.

## 8. Data Requirements

**Notification** (recipient-owned; tenant-related when linked to organization work)

- Unique identifier
- Recipient user identifier
- Organization identifier, empty for platform-only notices
- Type
- Title
- Body
- Related project identifier
- Related task identifier
- Related invitation identifier
- Read flag
- Created timestamp
- Read timestamp

**Notification preference** (platform-level, SHOULD HAVE)

- User identifier
- Notification type
- In-app enabled flag
- Email enabled flag

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| List notifications | Return the current user's notifications. |
| Get unread count | Return the unread notification count. |
| Mark notification read | Mark one notification as read. |
| Mark all read | Mark all of the current user's notifications as read. |
| Get preferences | Return notification preferences. SHOULD HAVE |
| Update preferences | Update notification preferences. SHOULD HAVE |

Notification creation is internal. Feature modules emit events; the notification module stores and delivers them.

## 10. Security & Authorization

- Notification APIs require authentication.
- Users can access only their own notifications and preferences.
- Notification payloads must not include data from organizations the user cannot access.
- Invitation notifications must not expose organization data beyond the invitation details the invitee is allowed to see.
- Email links must use unguessable tokens where they grant access.

## 11. Out of Scope

- Push notifications
- SMS notifications
- Slack or Microsoft Teams integrations
- Digest emails in MVP
- Notification delivery to users outside Workgrid, except invitation and account emails

## 12. Dependencies

- [01-authentication.md](./01-authentication.md)
- [03-organization-invitations.md](./03-organization-invitations.md)
- [06-projects.md](./06-projects.md)
- [07-tasks.md](./07-tasks.md)
- [08-comments-and-collaboration.md](./08-comments-and-collaboration.md)
