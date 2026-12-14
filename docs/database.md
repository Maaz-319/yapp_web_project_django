# Database

Yapp uses SQLite. Django migrations create the database structure in `db.sqlite3` at the project root. See [setup](setup.md) for the migration and demo data commands.

## Relationships

```mermaid
erDiagram
    USER ||--o{ POST : authors
    USER ||--o{ LIKE : gives
    POST ||--o{ LIKE : receives
    USER ||--o{ FOLLOW : starts
    USER ||--o{ FOLLOW : receives
```

A foreign key points to a row in another table. Each model has an auto-generated integer primary key named `id`.

## Yapp models

### User

The `accounts.User` model stores accounts and extends Django's `AbstractUser`.

| Field | What it stores |
| --- | --- |
| `id` | User ID. |
| `username` | Unique username, 3 to 20 word characters. Registration lowercases it. |
| `email` | Unique email, up to 254 characters. Registration lowercases it. |
| `display_name` | Name shown in the app, up to 50 characters. |
| `bio` | Optional profile text, up to 160 characters. |
| `password` | Django's encoded password hash. |
| `last_login` | Last login time, empty until set. |
| `date_joined` | Account creation time. |
| `is_active` | Whether Django allows the account to authenticate. True by default. |
| `is_staff` | Whether the account can use Yapp's admin API. False by default. |
| `is_superuser` | Django's flag for full model permissions. False by default. |
| `first_name`, `last_name` | Optional inherited name fields, each up to 150 characters. |
| `groups`, `user_permissions` | Inherited relationships for Django groups and direct permissions. |

### Post, Like, and Follow

| Model | Fields | Rules |
| --- | --- | --- |
| `posts.Post` | `id`, `author` (User), `content` (up to 280 characters), `created_at`, `edited_at` (empty until edited) | Newest IDs first. An index on `author` and descending `id` supports per-user post queries. |
| `posts.Like` | `id`, `user` (User), `post` (Post), `created_at` | Each user can like a given post once. |
| `social.Follow` | `id`, `follower` (User who follows), `following` (User being followed), `created_at` | Each pair can appear once in a given direction. A user cannot follow themselves. Newest IDs first. |

Django cascades deletions to related rows. Deleting a post removes its likes. Deleting a user removes their posts and those posts' likes, their own likes, and their incoming and outgoing follows.

## Django tables

- Sessions store login session data and expiry times.
- Groups and permissions store Django's built-in access records and user assignments. Yapp's admin access uses `is_staff`.
- Content types identify installed models so Django can link permissions to them.
