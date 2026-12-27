# Authentication & Identity

## 1. Overview

Authentication and identity give each person a Workgrid account. Users register with email and password, verify their email, log in, manage a session, reset a forgotten password, and update a basic profile.

Identity is platform-level. Organization membership, roles, and tenant data are defined in later PRDs. A logged-in user with an unverified email can access their account, but cannot create or join an organization until the email is verified.

## 2. Goals

- Allow a person to create one Workgrid account with email and password. `MUST HAVE`
- Confirm that the user owns the email address. `MUST HAVE`
- Allow verified and unverified users to log in. `MUST HAVE`
- Keep the user signed in with a 7-day session. `MUST HAVE`
- Allow password reset by email. `MUST HAVE`
- Allow the user to view and update a basic profile. `MUST HAVE`
- Allow the user to log out of the current session. `MUST HAVE`

## 3. User Roles

| Role | Access |
| --- | --- |
| Guest | Can register, log in, request password reset, and verify email. |
| Authenticated user | Can view and update their own profile, change password, and log out. |
| Verified user | Same as authenticated user, plus the ability to create or join organizations. |
| Super Admin | Uses the same login flow. Super Admin authorization is defined in [14-super-admin.md](./14-super-admin.md). |

Organization roles do not change authentication behavior.

## 4. Functional Requirements

1. The system shall allow a guest to register with name, email, and password. `MUST HAVE`
2. The system shall reject registration when the email is already in use. `MUST HAVE`
3. The system shall store passwords only as secure hashes. `MUST HAVE`
4. The system shall send a verification email after registration. `MUST HAVE`
5. The system shall allow a user to verify email with a time-limited token. `MUST HAVE`
6. The system shall allow a user to request a new verification email. `MUST HAVE`
7. The system shall allow login with email and password. `MUST HAVE`
8. The system shall allow login before email verification. `MUST HAVE`
9. The system shall create a session that lasts 7 days after successful login. `MUST HAVE`
10. The system shall allow the user to log out of the current session. `MUST HAVE`
11. The system shall allow a user to request a password reset email. `MUST HAVE`
12. The system shall allow a password reset with a time-limited token. `MUST HAVE`
13. The system shall allow an authenticated user to view their profile. `MUST HAVE`
14. The system shall allow an authenticated user to update their name. `MUST HAVE`
15. The system shall allow an authenticated user to change their password by providing the current password. `MUST HAVE`
16. The system shall show a clear verification reminder to unverified users. `MUST HAVE`
17. The system shall allow an authenticated user to change their email, then require verification of the new email. `SHOULD HAVE`
18. The system shall allow the user to log out of all sessions. `SHOULD HAVE`
19. The system shall support an optional profile avatar. `NICE TO HAVE`

## 5. Business Rules

1. Email addresses are unique across the platform and stored in lowercase.
2. Name is required and must be 2 to 80 characters.
3. Password must be at least 8 characters.
4. Registration does not create an organization.
5. A verification token expires after 24 hours.
6. A used or expired verification token cannot be reused.
7. An unverified user can log in and manage their profile.
8. An unverified user cannot create an organization or accept an invitation.
9. Login fails with a generic error when email or password is wrong.
10. Password reset requests always return a generic success message, whether or not the email exists.
11. A password reset token expires after 1 hour.
12. A successful password reset invalidates the reset token and logs the user in with a new session. Existing sessions for that user are ended.
13. Changing password requires the current password and a new password of at least 8 characters.
14. Logout ends only the current session in MVP.
15. Session expiry requires the user to log in again.
16. Super Admin accounts use the same identity rules. Super Admin status is not granted through registration.

## 6. User Stories

- As a guest, I want to register with my email and password, so that I can create a Workgrid account.
- As a new user, I want to verify my email, so that I can create or join an organization.
- As a user, I want to log in, so that I can access my account.
- As a user, I want to reset my password, so that I can recover access if I forget it.
- As a user, I want to update my name, so that teammates see the correct display name.
- As a user, I want to log out, so that my session ends on this device.
- As an unverified user, I want to see that verification is still required, so that I know why organization actions are blocked.

## 7. Acceptance Criteria

1. **Register**
   - Given a guest with a unique email and a password of at least 8 characters
   - When they submit the registration form
   - Then an account is created, a verification email is sent, and the user is logged in.

2. **Duplicate email**
   - Given an email that already has an account
   - When a guest tries to register with that email
   - Then registration is rejected and no second account is created.

3. **Verify email**
   - Given an unverified user with a valid verification token
   - When they open the verification link
   - Then the email is marked verified and organization actions become available.

4. **Expired verification**
   - Given a verification token older than 24 hours
   - When the user opens the link
   - Then verification fails and the user can request a new email.

5. **Unverified organization block**
   - Given a logged-in unverified user
   - When they try to create an organization or accept an invitation
   - Then the action is rejected until the email is verified.

6. **Login**
   - Given a registered user with the correct password
   - When they log in
   - Then a session is created and lasts 7 days.

7. **Logout**
   - Given a logged-in user
   - When they log out
   - Then the current session ends and protected pages require login.

8. **Password reset**
   - Given a user who requested a reset and has a valid token
   - When they set a new password of at least 8 characters
   - Then the password is updated and previous sessions for that user are ended.

## 8. Data Requirements

**User** (platform-level)

- Unique identifier
- Name
- Email
- Password hash
- Email verified flag
- Email verified timestamp
- Created timestamp
- Updated timestamp

**Session** (platform-level)

- Unique identifier
- User identifier
- Created timestamp
- Expires timestamp
- Last used timestamp

**Email verification token** (platform-level)

- User identifier
- Token hash
- Expires timestamp
- Used timestamp

**Password reset token** (platform-level)

- User identifier
- Token hash
- Expires timestamp
- Used timestamp

## 9. API Requirements

| Operation | Purpose |
| --- | --- |
| Register | Create a user account and start a session. |
| Login | Authenticate with email and password and create a session. |
| Logout | End the current session. |
| Get current user | Return the authenticated user's identity and verification state. |
| Update profile | Update the authenticated user's name. |
| Change password | Update password after checking the current password. |
| Request email verification | Send a new verification email. |
| Verify email | Confirm email with a token. |
| Request password reset | Send a reset email if the account exists. |
| Reset password | Set a new password with a valid reset token. |

## 10. Security & Authorization

- Authentication is required for profile, logout, and password change.
- Users can read and update only their own profile.
- Passwords, verification tokens, and reset tokens must never be stored or returned in plain text.
- Login, registration, and reset endpoints should be rate limited.
- Session identifiers must be unguessable and transmitted securely.
- Authentication does not grant organization access. Tenant authorization is defined in [04-role-based-access-control.md](./04-role-based-access-control.md).
- Super Admin login uses this same identity system. Platform authorization is defined in [14-super-admin.md](./14-super-admin.md).

## 11. Out of Scope

- Social login
- Magic-link login
- Multi-factor authentication
- Passkeys
- Account deletion
- Impersonation by Super Admin

## 12. Dependencies

- None. This is the first module.
- Email delivery is required for verification and password reset.
- Organization creation and invitation acceptance depend on verified email, as defined in [02-organizations.md](./02-organizations.md) and [03-organization-invitations.md](./03-organization-invitations.md).
