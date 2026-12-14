# Local setup

Use Python 3.12 and a terminal in the project root. The local versions checked for this guide are Python 3.12.3 and Django 6.1.4. Python provides SQLite support through its `sqlite3` module.

## Install and run

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install Django==6.1.4
python manage.py migrate
python manage.py runserver
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser. The first migration creates `db.sqlite3` in the project root.

On Windows PowerShell, use `py -3.12 -m venv .venv` and `.\.venv\Scripts\Activate.ps1` for the first two steps.

## Optional demo data and admin access

Run these commands in the activated environment. Load the fixture into a fresh local database after migrations if you want sample users, posts, follows, and likes. Create a separate local admin so you can sign in with a password you choose.

```bash
python manage.py loaddata fixtures/seed.json
python manage.py createsuperuser
```

To start with an empty database and your own admin, run only `createsuperuser`.

## First-run check

1. Open the site. Register a test account or use the local admin you created.
2. Sign in with a username or email and publish a short post. It should appear at the top of Home.
3. Sign in as your local admin and open **Admin** from the sidebar. The user list should load.
