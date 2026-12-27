# Organization Invitations Technical Design

## 1. Purpose

Implement email invitations, accept/reject, expiration, resend, and revoke as defined in [PRD 03](../prds/03-organization-invitations.md).

## 2. Related Documents

- [PRD 03 Invitations](../prds/03-organization-invitations.md)
- [TRD 01 Authentication](./01-authentication.md)
- [TRD 02 Organizations](./02-organizations.md)
- [TRD 04 RBAC](./04-role-based-access-control.md)
- [TRD 13 Billing](./13-subscriptions-and-billing.md)

## 3. Scope

MVP:

- Invite by email and role
- List pending invitations
- Accept and reject
- Expire after 7 days
- Resend and revoke
- Register from invitation, then accept after verification

Later:

- Notify Owner/Admin on accept or reject

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `InvitationService` | Create, accept, reject, resend, revoke, expire |
| `InvitationRepository` | Invitation persistence |
| `UsageLimitService` | Member limit check on accept |
| `MailService` | Send invitation email |
| `InvitationExpiryJob` | Mark overdue pending invitations as expired |

### 4.2 Create invitation

1. Require Owner or Admin.
2. Normalize email.
3. Reject if email is already a member.
4. Reject if a pending invitation already exists for that email.
5. Create invitation with hashed token, role `admin` or `member`, expiry now + 7 days.
6. Send email with raw token link: `/invitations/:token`.

### 4.3 Accept invitation

1. Require authenticated and verified user.
2. Load invitation by token hash.
3. Require status `pending` and unexpired.
4. Require current user email equals invitation email.
5. Check member limit.
6. In one transaction, create membership and mark invitation `accepted`.

### 4.4 New user path

1. Guest opens invitation link and sees organization name and role.
2. Guest registers with the invited email.
3. After verification, user accepts the invitation.

### 4.5 Expiry job

`node-cron` runs periodically and marks pending invitations with `expiresAt < now` as `expired`. Accept also checks expiry so a delayed job cannot allow a stale accept.

## 5. Data Model

Uses `OrganizationInvitation`.

Indexes:

- `tokenHash`
- (`organizationId`, `email`, `status`)

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `invitation.create` | Owner or Admin | Create invitation |
| `invitation.list` | Owner or Admin | List organization invitations |
| `invitation.getByToken` | Public or authenticated | Show invitation details |
| `invitation.accept` | Verified | Accept invitation |
| `invitation.reject` | Authenticated | Reject invitation |
| `invitation.resend` | Owner or Admin | Resend and refresh expiry |
| `invitation.revoke` | Owner or Admin | Revoke pending invitation |
| `invitation.listMine` | Authenticated | List pending invitations for current email |

Organization invitation management procedures require `organizationSlug`. Token procedures use the invitation token.

## 7. Authorization and Tenancy

- Members cannot manage invitations.
- Accept and reject require matching verified email.
- Invitation lists are tenant-scoped.
- Suspended or deleted organizations cannot receive accepts.

## 8. Frontend Design

Pages:

- `/orgs/:orgSlug/settings` invitation form and pending list
- `/invitations/:token` accept or reject

Behavior:

- If guest, send user to register/login and return to the invitation page
- If unverified, show verification required
- After accept, navigate to `/orgs/:orgSlug`

## 9. Validation Rules

- Email required and valid
- Role: `admin` or `member`
- Token required

## 10. Errors

| Case | Code |
| --- | --- |
| Member tries to invite | `FORBIDDEN` |
| Duplicate pending invite | `CONFLICT` |
| Expired, revoked, or used token | `BAD_REQUEST` |
| Email mismatch | `FORBIDDEN` |
| Member limit reached | `PRECONDITION_FAILED` |

## 11. Testing

- Admin can invite; Member cannot
- Accept creates membership
- Unverified user cannot accept
- Expired invitation cannot be accepted
- Resend invalidates old token
- Free org with 5 members blocks accept

## 12. Out of Scope

- Public invite links
- Bulk invitations
- Domain auto-join

## 13. Dependencies

- Auth, organizations, RBAC, billing limits, mail, cron
