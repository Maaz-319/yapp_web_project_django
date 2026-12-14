# Auth

## Authentication

Authentication checks who is using Yapp. Both username and email sign-in use the same Django session flow.

1. Registration validates the account details, lowercases the username and email, and stores a password hash. The user then signs in.
2. Login accepts either a username or an email as the identifier. For an email, Yapp looks up the matching username before Django checks the password.
3. On success, Django starts a session and sends a session cookie. **Remember me** sets the session duration to 30 days. With the box unchecked, the cookie expires when the browser closes.
4. The browser sends the session cookie on later requests. `GET /api/v1/me/` returns the signed-in user. Logging out ends the session.

### CSRF

CSRF stands for cross-site request forgery. Django uses a token to check requests that change data. A Yapp page sets the `csrftoken` cookie, and JavaScript sends its value in the `X-CSRFToken` header. The browser uses the current cookie value after login because Django changes the token when a user signs in.

## Authorization

Authorization checks what a user can do. Role-based access control (RBAC) gives admin permissions to users with `is_staff` set.

| Role | Access |
| --- | --- |
| Guest | Open pages and call the register, login, and logout endpoints with valid CSRF. Protected API calls require sign-in. |
| Signed-in user | Read the feed and profiles, search, like posts, follow users, create posts, edit their own profile, and edit or delete their own posts. |
| Admin | Use all signed-in features and the account management API. Admins can list users, change `is_staff`, and delete accounts within the rules below. |

- Post edit and delete check the author, including when the caller is an admin.
- An admin cannot delete their own account.
- The last admin cannot lose admin access or be deleted.
- The Admin page checks the user's role in the browser. The API also checks `is_staff` before running admin actions.

See the [API guide](api.md) for access rules and error codes by endpoint.
