# Repo structure

```text
.
├── README.md       Project overview and documentation links
├── docs/           Technical guides
├── manage.py       Django commands such as migrate and runserver
├── config/         Settings, root URLs, API helpers, and server entry points
├── accounts/       Accounts, login, profiles, and admin API
├── posts/          Feed, posts, and likes
├── social/         Search, profile lookup, and follows
├── pages/          Routes for HTML pages
├── templates/      HTML pages
├── static/         JavaScript, CSS, and images
└── fixtures/       Demo data
```

In a backend app, start with `urls.py` to find the route and `views.py` to see what it does. `forms.py`, where present, validates input. `models.py` defines data models, and `migrations/` holds database changes.

The shared browser API client is in `static/js/api.js`. Each page has its own script in the same folder. Local setup creates `.venv/` and `db.sqlite3`, which Git ignores.
