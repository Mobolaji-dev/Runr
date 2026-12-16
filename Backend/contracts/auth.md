# Authentication API contract

These are the current backend request and response shapes for the frontend. The local API base URL is `http://localhost:8000`.

## `POST /auth/signup`

Creates a Runr profile and returns a Supabase access token immediately.

### Request

```json
{
  "full_name": "Ada Okafor",
  "email": "ada@example.com",
  "phone": "+2348012345678",
  "password": "sample1234"
}
```

All four fields are required. `full_name` must contain at least two characters; email must be valid; phone must contain 7–15 digits (spaces and punctuation are normalized, and a leading `+` is preserved); password must be 8–128 characters and contain at least one letter and one number. Email is normalized to lowercase.

### Success — `201 Created`

```json
{
  "token": "<supabase-access-token>",
  "user": {
    "id": "<uuid>",
    "full_name": "Ada Okafor",
    "email": "ada@example.com",
    "phone": "+2348012345678",
    "created_at": "2026-12-14T08:00:00Z"
  }
}
```

The frontend should retain `token` for authenticated requests and show the profile from `user`. Phone is required at signup, but it is not phone-verified.

## `POST /auth/login`

### Request

```json
{
  "email": "ada@example.com",
  "password": "sample1234"
}
```

Both fields are required. Email must be valid. Email is normalized to lowercase.

### Success — `200 OK`

Returns the same `{ "token", "user" }` shape as signup.

## `GET /me`

Returns the signed-in user's profile.

### Request headers

```http
Authorization: Bearer <token>
```

### Success — `200 OK`

Returns the `user` object shown above (without a wrapping `user` key).

## Errors

All errors use this shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "fields": [
      { "field": "email", "message": "Enter a valid email address." }
    ]
  }
}
```

`fields` appears for request validation failures. Common statuses:

| Status | Code | When |
| --- | --- | --- |
| `401` | `UNAUTHENTICATED` | Wrong credentials, missing bearer token, or expired/invalid session. |
| `409` | `CONFLICT` | Email or phone is already registered. |
| `422` | `VALIDATION_ERROR` | Missing or invalid request fields. |
| `503` | `HTTP_ERROR` | Supabase is unavailable or signup did not return a session. |

During the hackathon, Supabase **Confirm email** is disabled so signup returns a session immediately. Email format is checked, but email ownership is not verified in this flow. Passwords are sent to Supabase Auth over HTTPS; the frontend must not log or persist the password.
