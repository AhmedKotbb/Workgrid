# Authentication Technical Design

## 1. Purpose

Implement registration, login, email verification, password reset, profile, and session management as defined in [PRD 01](../prds/01-authentication.md).

## 2. Related Documents

- [PRD 01 Authentication](../prds/01-authentication.md)
- [Architecture Overview](./architecture-overview.md)
- [Data Model](./data-model.md)
- [Coding Standards](./coding-standards.md)

## 3. Scope

MVP:

- Register, login, logout
- Email verification
- Password reset
- Profile read and name update
- Password change
- 7-day cookie sessions

Later:

- Change email
- Logout all sessions
- Avatar

## 4. Backend Design

### 4.1 Classes

| Class | Responsibility |
| --- | --- |
| `AuthService` | Register, login, logout, verification, password reset, password change |
| `UserService` | Profile read and update |
| `SessionService` | Create, validate, and delete sessions |
| `PasswordService` | Hash and verify passwords with Argon2id |
| `TokenService` | Create random tokens and hashes |
| `UserRepository` | User persistence |
| `SessionRepository` | Session persistence |
| `AuthTokenRepository` | Verification and reset tokens |
| `MailService` | Send verification and reset emails |

### 4.2 Session flow

1. On successful login or register, create a random session token.
2. Store `tokenHash` and `expiresAt = now + 7 days`.
3. Set httpOnly cookie with the raw token.
4. On each request, hash the cookie token, load the session, reject if missing or expired, then load the user.
5. Update `lastUsedAt` on authenticated requests.
6. Logout deletes the session row and clears the cookie.

### 4.3 Registration flow

1. Validate name, email, and password.
2. Reject duplicate email with `CONFLICT`.
3. Hash password and create user with `emailVerifiedAt = null`.
4. Create verification token that expires in 24 hours.
5. Send verification email through Mailpit in development.
6. Create session and log the user in.

### 4.4 Verification flow

1. Hash the token from the email link.
2. Reject missing, used, or expired tokens.
3. Set `emailVerifiedAt`.
4. Mark token used.

### 4.5 Password reset flow

1. Always return success from the request endpoint.
2. If the user exists, create a reset token that expires in 1 hour and send email.
3. On reset, validate token, update password hash, mark token used, and delete all sessions for that user.
4. Create a new session for the current browser.

## 5. Data Model

Uses `User`, `Session`, `EmailVerificationToken`, and `PasswordResetToken` from [data-model.md](./data-model.md).

## 6. tRPC Procedures

| Procedure | Auth | Purpose |
| --- | --- | --- |
| `auth.register` | Public | Create account and session |
| `auth.login` | Public | Create session |
| `auth.logout` | Authenticated | End current session |
| `auth.me` | Authenticated | Return current user |
| `auth.requestEmailVerification` | Authenticated | Resend verification email |
| `auth.verifyEmail` | Public | Verify email with token |
| `auth.requestPasswordReset` | Public | Send reset email if account exists |
| `auth.resetPassword` | Public | Set new password with token |
| `auth.changePassword` | Authenticated | Change password with current password |
| `user.updateProfile` | Authenticated | Update name |

## 7. Authorization and Tenancy

- Auth procedures are platform-level.
- Users can update only their own profile.
- Unverified users can call `auth.me` and profile procedures.
- Organization procedures later require `emailVerifiedAt`.

## 8. Frontend Design

Pages:

- `/register`
- `/login`
- `/verify-email`
- `/forgot-password`
- `/reset-password`
- `/profile`

Behavior:

- Store no session token in JavaScript.
- Use `auth.me` to restore session on app load.
- Show a verification banner when `emailVerifiedAt` is null.
- Redirect guests away from protected routes.
- After login, send users to `/orgs`.

## 9. Validation Rules

- Name: 2 to 80 characters
- Email: valid email, stored lowercase
- Password: minimum 8 characters
- Reset and verification tokens: required non-empty strings

## 10. Errors

| Case | Code |
| --- | --- |
| Invalid login | `UNAUTHORIZED` with generic message |
| Duplicate email | `CONFLICT` |
| Invalid or expired token | `BAD_REQUEST` |
| Missing session | `UNAUTHORIZED` |
| Wrong current password | `BAD_REQUEST` |

## 11. Testing

- Register creates user, session, and verification token
- Duplicate email is rejected
- Login works before verification
- Unverified user is blocked from organization creation in later modules
- Expired verification token fails
- Password reset invalidates old sessions
- Logout clears the current session

## 12. Out of Scope

- Social login
- MFA
- Account deletion
- JWT auth

## 13. Dependencies

- Mailpit and `MailService`
- Prisma user and session tables
- Required by every later module
