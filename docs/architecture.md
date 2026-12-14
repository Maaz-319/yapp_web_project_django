# Backend architecture

Yapp is one Django project. Django serves the HTML pages and the JSON API from the same site. Browser JavaScript calls the API under `/api/v1/`.

```mermaid
flowchart LR
    Browser["Browser"]
    Routes["Django routing in config"]
    Pages["pages app"]
    Templates["HTML templates"]
    Static["Django staticfiles in local development"]
    Accounts["accounts app"]
    Posts["posts app"]
    Social["social app"]
    ORM["Django ORM"]
    DB[("SQLite")]

    Browser --> Routes
    Routes --> Pages
    Pages --> Templates
    Templates --> Browser
    Browser -->|Requests for CSS and JavaScript| Static
    Routes --> Accounts
    Routes --> Posts
    Routes --> Social
    Accounts --> ORM
    Posts --> ORM
    Social --> ORM
    ORM --> DB
```

| Component | Job |
| --- | --- |
| `config` | Holds settings and URL routing. It also provides shared API helpers for login checks, JSON responses, and pagination. |
| `pages` | Serves page templates and sets the CSRF cookie used when the browser sends changes. |
| `accounts` | Handles registration, login, logout, profile editing, and admin account actions. |
| `posts` | Handles the feed, posts, and likes. |
| `social` | Handles search, profile lookup, and follows. |
| Django ORM and SQLite | The ORM turns model queries into database operations. SQLite stores the data in a local file. |

## Example request

The feed includes the signed-in user's posts and posts by people they follow.

```mermaid
sequenceDiagram
    participant Browser
    participant Django as Django middleware and routing
    participant Feed as Feed view
    participant DB as SQLite via Django ORM
    Browser->>Django: GET /api/v1/feed/
    Django->>Django: Load user from session
    Django->>Feed: Send request to feed view
    Feed->>DB: Read matching posts and like details
    DB-->>Feed: Return results
    Feed-->>Django: Return JSON with posts and next_page
    Django-->>Browser: 200 OK
```

See [API contracts](api.md), [flows](flows.md), and [database models](database.md).
