# Flows

## User and admin flows

| Flow | Steps |
| --- | --- |
| Register | Open Register, enter account details, and submit. Django validates the form and creates the account. The browser opens Login. |
| Log in | Enter a username or email and a password. Django creates a session after checking the credentials. The browser opens Home. |
| Log out | Select Log out. Django ends the session and the browser opens Login. |
| Read the feed | Open Home. The feed shows your posts and posts from people you follow, newest first. Select Load more to fetch the next page. |
| Create a post | Enter up to 280 characters and submit. The new post appears at the top of the feed. |
| Edit or delete a post | Open the controls on your own post. Save edited text to update the post, or confirm deletion to remove it. |
| Like or unlike | Select the heart on a post. The API updates the like and returns the new count. The browser updates the heart and count. |
| Search for people | Enter a username or display name. Results show up to 20 matches. Open a profile or follow someone directly from the results. |
| View or edit a profile | Open a profile to see the bio, join date, counts, and posts. On your own profile, save a new display name or bio. |
| Follow or unfollow | Select Follow or Following on a profile, in search results, or in a connection list. Following adds that person's posts to your feed. Unfollowing removes them from the feed the next time it loads. |
| View connections | Open Followers or Following from a profile. Switch tabs to change the list. Use Load more when another page is available. |
| Manage users | Open Admin as a staff user. List accounts, grant or remove admin access, or confirm deletion of another account. The list reloads after a successful change. |

Signed-in pages check the current session before loading data. If the page gets a `401` during that check, it opens Login. See [auth](auth.md) for restrictions on account and post changes.

## Internal flows

| Flow | Steps |
| --- | --- |
| Routing | Django matches the URL to a view. Page views serve HTML and set the CSRF cookie. API views read the request and return the result. |
| Validation | Django checks CSRF on requests that change data. API views check access, read JSON when needed, and validate inputs using forms. Invalid JSON returns `400`. Invalid form fields return `422` with field messages. |
| Session | Login starts a Django session and sets a cookie. Later requests send the cookie so Django can identify the user. Logout ends the session. |
| Persistence | Views use models through the Django ORM to read or change SQLite data. The database enforces constraints such as one like per user per post. |

### Login

```mermaid
sequenceDiagram
    participant Browser
    participant API as Login API
    participant DB as User and session data
    Browser->>API: Send identifier and password with CSRF token
    API->>DB: Read account and password hash
    API->>API: Check password
    alt Valid credentials
        API->>DB: Save session
        API-->>Browser: Return user data and session cookie
        Browser->>Browser: Open Home
    else Invalid credentials
        API-->>Browser: Return 401 INVALID_CREDENTIALS
        Browser->>Browser: Show error on Login
    end
```

### Create a post

```mermaid
sequenceDiagram
    participant Browser
    participant API as Posts API
    participant DB as SQLite
    Browser->>API: Send content with session and CSRF token
    API->>API: Check sign-in and validate content
    alt Valid content
        API->>DB: Save post with the signed-in user as author
        DB-->>API: Return new post data
        API-->>Browser: Return 201 with post
        Browser->>Browser: Show post at the top of the feed
    else Invalid content
        API-->>Browser: Return 422 with field error
        Browser->>Browser: Show the error by the form
    end
```

See the [API guide](api.md) for the request and response fields.
