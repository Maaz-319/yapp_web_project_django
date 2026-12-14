# API

All paths below start with `/api/v1`. For example, `GET /feed/` means `GET /api/v1/feed/`. Keep the trailing slash. Send JSON objects with `Content-Type: application/json` for requests with a body.

Register, login, and logout are available without a session. All other operations require sign-in. Admin routes also require `is_staff`. For requests that change data, load a Yapp page to get the `csrftoken` cookie and send its value as `X-CSRFToken`. Send the session cookie on signed-in requests. See [auth](auth.md).

## Shared responses

Success returns `{"success": true, "data": {...}}`. The endpoint tables list the fields inside `data`. Application errors return `success: false` with an `error` object containing `code`, `message`, and `fields`. The `fields` object maps field names to their first validation message and is empty for errors without field details.

| Status | Code or response | When it happens |
| --- | --- | --- |
| `400` | `INVALID_JSON` | A request body expected to be a JSON object cannot be parsed as one. |
| `401` | `INVALID_CREDENTIALS` or `UNAUTHORIZED` | Login fails, or the route requires sign-in. |
| `403` | `FORBIDDEN` or HTML | The caller lacks the required role or ownership. Django returns HTML when the CSRF check fails. |
| `404` | HTML | Django cannot find the route or the requested record. |
| `405` | HTML | Django does not support the method on that route. |
| `422` | `VALIDATION_ERROR` or an endpoint-specific code | A field or action fails validation. |

A paginated response contains up to 20 items. Use `?page=2` to request page 2, or pass the returned `next_page` as the next page number. `next_page` is `null` at the end. Omit `page` to start at page 1. Django uses page 1 for a non-integer and the last page for an integer outside the available range.

### Shared objects

IDs and counts are integers. Flags are booleans. Text and timestamps are strings. Timestamps use ISO 8601. `edited_at` is `null` until the post is edited.

| Object | Fields |
| --- | --- |
| Account | `id`, `username`, `display_name`, `bio`, `email`, `is_staff`, `date_joined` |
| User card | `id`, `username`, `display_name`, `bio`, `is_following` (the caller follows this user) |
| Profile | User card fields plus `date_joined`, `follower_count`, `following_count`, `post_count`, `is_me` |
| Post | `id`, `content`, `created_at`, `edited_at`, `is_mine`, `is_edited`, `like_count`, `liked_by_me`, `author` (object with `id`, `username`, `display_name`) |

## Accounts and admin

| Method and path | Input and access | Success |
| --- | --- | --- |
| `POST /auth/register/` | `username` (3 to 20 word characters, unique), `email` (valid and unique), `display_name` (up to 50 characters), and `password` (must pass Django's configured validators). All are required strings. | `201` with `user` (Account). |
| `POST /auth/login/` | `identifier` (username or email) and `password` are required strings. Optional boolean `remember_me` defaults to false. | `200` with `user` (Account) and a session cookie. |
| `POST /auth/logout/` | No body. | `200` with `message`. Ends the session and clears its cookie when present. |
| `GET /me/` | Signed-in user. | `200` with `user` (Account). |
| `PATCH /me/` | Own account. Required string `display_name` (up to 50 characters). Optional string `bio` (up to 160 characters). Omitting `bio` clears it. | `200` with updated `user` (Account). |
| `GET /admin/users/` | Admin only. | `200` with `users` (list of Account objects, ordered by ID and unpaginated). |
| `PATCH /admin/users/{id}/` | Admin only. Boolean `is_staff` sets admin access. Omission is treated as false. | `200` with updated `user` (Account). |
| `DELETE /admin/users/{id}/` | Admin only. No body. | `200` with `deleted: true` and the deleted user's `id`. |

Registration lowercases usernames and emails and leaves sign-in to the login endpoint. Admin actions return `422 LAST_ADMIN` when they would remove the last admin. Deleting your own account returns `422 CANNOT_DELETE_SELF`.

## Feed, posts, and likes

| Method and path | Input and access | Success |
| --- | --- | --- |
| `GET /feed/` | Optional `page`. Includes the caller's posts and posts by people they follow. | `200` with `posts` (list of Post objects) and `next_page`. |
| `POST /posts/` | Required string `content` (1 to 280 characters after trimming). | `201` with `post` (Post). |
| `GET /posts/{id}/` | Signed-in user. | `200` with `post` (Post). |
| `PATCH /posts/{id}/` | Author only. Required string `content` (1 to 280 characters after trimming). | `200` with updated `post` (Post). Sets `edited_at`. |
| `DELETE /posts/{id}/` | Author only. No body. | `200` with `deleted: true`. |
| `POST /posts/{id}/like/` | No body. Adds the caller's like if needed. | `200` with `post_id`, `liked_by_me: true`, and `like_count`. |
| `DELETE /posts/{id}/like/` | No body. Removes the caller's like if present. | `200` with `post_id`, `liked_by_me: false`, and `like_count`. |
| `GET /users/{username}/posts/` | Optional `page`. | `200` with `posts` (list of Post objects) and `next_page`. |

Post lists are ordered by newest ID first.

## Search, profiles, and follows

| Method and path | Input and access | Success |
| --- | --- | --- |
| `GET /users/` | Optional `q`. Matches part of a username or display name, ignoring case. | `200` with `users` (up to 20 User cards, ordered by username). Empty `q` returns an empty list. |
| `GET /users/{username}/` | Signed-in user. | `200` with `profile` (Profile). |
| `POST /users/{username}/follow/` | No body. Adds the follow if needed. | `200` with `is_following: true` and `follower_count` for the target user. |
| `DELETE /users/{username}/follow/` | No body. Removes the follow if present. | `200` with `is_following: false` and `follower_count` for the target user. |
| `GET /users/{username}/followers/` | Optional `page`. | `200` with `users` (list of User cards) and `next_page`. |
| `GET /users/{username}/following/` | Optional `page`. | `200` with `users` (list of User cards) and `next_page`. |

Follower and following lists show the newest follow IDs first. Following yourself returns `422 CANNOT_FOLLOW_SELF`.

## Examples

Send this body with `POST /api/v1/auth/login/` to sign in with an email.

```json
{"identifier": "alex@example.com", "password": "example-password", "remember_me": true}
```

A successful login returns the account in `data.user`.

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 12,
      "username": "alex",
      "display_name": "Alex",
      "bio": "",
      "email": "alex@example.com",
      "is_staff": false,
      "date_joined": "2026-12-14T12:00:00Z"
    }
  }
}
```

An empty feed returns `200` with no next page.

```json
{"success": true, "data": {"posts": [], "next_page": null}}
```

Submitting a blank post returns `422`.

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the highlighted fields.",
    "fields": {"content": "This field is required."}
  }
}
```
