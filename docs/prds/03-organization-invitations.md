# Organization Invitations

## 1. Overview

Invitations let an Owner or Admin add people to an organization by email. The invited person can accept or reject the invitation. Invitations expire after 7 days and can be resent or revoked.

If the invited email does not have a Workgrid account, the person registers, verifies email, then accepts the invitation.

## 2. Goals

- Allow Owner and Admin to invite people by email. `MUST HAVE`
- Allow the invited person to accept or reject an invitation. `MUST HAVE`
- Expire invitations after 7 days. `MUST HAVE`
- Allow Owner and Admin to resend or revoke a pending invitation. `MUST HAVE`
- Support invitees who do not yet have an account. `MUST HAVE`
- Enforce organization member limits when an invitation is accepted. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Owner | Can invite as Admin or Member, and can resend or revoke invitations. |
| Admin | Can invite as Admin or Member, and can resend or revoke invitations. |
| Member | Cannot invite, resend, or revoke. |
| Invited user | Can accept or reject an invitation sent to their email. |
| Guest with invited email | Can register, then accept after verification. |

## 4. Functional Requirements

1. The system shall allow Owner and Admin to invite a person by email and role. `MUST HAVE`
2. The system shall send an invitation email with an accept link. `MUST HAVE`
3. The system shall list pending invitations for the current organization. `MUST HAVE`
4. The system shall allow the invited user to view invitation details. `MUST HAVE`
5. The system shall allow the invited user to accept a pending invitation. `MUST HAVE`
6. The system shall allow the invited user to reject a pending invitation. `MUST HAVE`
7. The system shall mark invitations as expired after 7 days. `MUST HAVE`
8. The system shall allow Owner and Admin to resend a pending or expired invitation. `MUST HAVE`
9. The system shall allow Owner and Admin to revoke a pending invitation. `MUST HAVE`
10. The system shall allow a guest to register from an invitation, then accept after email verification. `MUST HAVE`
11. The system shall create organization membership when an invitation is accepted. `MUST HAVE`
12. The system shall reject acceptance when the organization is at its member limit. `MUST HAVE`
13. The system shall notify Owner and Admin in-app when an invitation is accepted or rejected. `SHOULD HAVE`

## 5. Business Rules

1. Invitations are tenant-owned.
2. Only Owner and Admin can invite.
3. Invite role can be `admin` or `member`. Invitations cannot grant Owner.
4. Email is required and stored in lowercase.
5. An organization cannot have two pending invitations for the same email.
6. An existing member cannot be invited again.
7. Invitation token expires 7 days after send or last resend.
8. Resend issues a new token, extends expiry by 7 days, and invalidates the previous token.
9. Revoked, accepted, rejected, and expired invitations cannot be accepted.
10. Expired invitations can be resent. Resend returns them to `pending`.
11. Acceptance requires a logged-in user whose verified email matches the invitation email.
12. If the invitee has no account, they register first. Login is allowed before verification, but acceptance waits for verification.
13. After acceptance, the user becomes a member with the invited role and the organization can become current.
14. Rejection does not create membership.
15. Accepting an invitation counts toward the member limit. Pending invitations do not count as members.
16. If the Free plan already has 5 members, acceptance is blocked until the organization upgrades or a member is removed.
17. Invitations for suspended or deleted organizations cannot be accepted.
18. A user can hold invitations from multiple organizations at the same time.

## 6. User Stories

- As an Admin, I want to invite a teammate by email, so that they can join our organization.
- As an invited user, I want to accept an invitation, so that I can work in that organization.
- As an invited user, I want to reject an invitation, so that I do not join an organization I do not want.
- As an Admin, I want to resend an invitation, so that the invitee receives a fresh link.
- As an Admin, I want to revoke an invitation, so that a mistaken invite can no longer be used.
- As a new user, I want to register from an invitation, so that I can join after verifying my email.

## 7. Acceptance Criteria

1. **Send invitation**
   - Given an Admin in an organization below the member limit
   - When they invite `alex@example.com` as Member
   - Then a pending invitation is created and an email is sent.

2. **Member cannot invite**
   - Given a Member
   - When they try to invite someone
   - Then the request is denied.

3. **Accept invitation**
   - Given a verified user whose email matches a pending invitation
   - When they accept it
   - Then membership is created with the invited role and the invitation becomes `accepted`.

4. **Unverified accept block**
   - Given a logged-in unverified user with a matching invitation
   - When they try to accept
   - Then acceptance is rejected until the email is verified.

5. **Expiration**
   - Given a pending invitation older than 7 days
   - When the invitee tries to accept
   - Then the invitation is treated as expired and acceptance fails.

6. **Revoke**
   - Given a pending invitation
   - When an Admin revokes it
   - Then the invitation becomes `revoked` and the old link cannot be accepted.

7. **Member limit**
   - Given a Free organization with 5 members
   - When an invitee tries to accept
   - Then acceptance is blocked and membership is not created.

## 8. Data Requirements

**Organization invitation** (tenant-owned)

- Unique identifier
- Organization identifier
- Email
- Role: `admin` or `member`
- Status: `pending`, `accepted`, `rejected`, `expired`, `revoked`
- Token hash
- Invited by user identifier
- Expires timestamp
- Accepted or rejected timestamp
- Created timestamp
- Last sent timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Create invitation | Invite an email to the current organization. |
| List invitations | Return invitations for the current organization. |
| Get invitation by token | Show invitation details to the invitee. |
| Accept invitation | Create membership from a valid invitation. |
| Reject invitation | Mark the invitation as rejected. |
| Resend invitation | Send a new invitation email and refresh expiry. |
| Revoke invitation | Cancel a pending invitation. |
| List my invitations | Return pending invitations for the current user's email. |

## 10. Security & Authorization

- Invitation management requires Owner or Admin in the current organization.
- Invitation tokens must be unguessable and stored hashed.
- Accept and reject require the authenticated user's verified email to match the invitation email.
- Invitation lists are tenant-scoped. One organization cannot see another organization's invitations.
- Members cannot view or manage invitations.
- Super Admin does not accept customer invitations through the platform area.

## 11. Out of Scope

- Invite links that anyone can use
- Bulk CSV invitations
- Domain-based auto-join
- Inviting people as Owner
- Guest or external collaborator accounts

## 12. Dependencies

- [01-authentication.md](./01-authentication.md)
- [02-organizations.md](./02-organizations.md)
- [04-role-based-access-control.md](./04-role-based-access-control.md)
- [13-subscriptions-and-billing.md](./13-subscriptions-and-billing.md)
- In-app notices after accept or reject: [10-notifications.md](./10-notifications.md)
