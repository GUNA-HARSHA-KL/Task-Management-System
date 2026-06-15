# Discussion Forum — Backend (FastAPI)

FastAPI backend with PostgreSQL, SQLAlchemy, and JWT authentication.

## Prerequisites

- Python 3.11+ (3.12 recommended; password hashing uses PBKDF2 from the standard library)
- PostgreSQL running locally
- Database user: `postgres` / password: `postgres`

## PostgreSQL setup

Create the application database (run once):

```bash
createdb -U postgres discussion_forum
```

Or with `psql`:

```bash
psql -U postgres -c "CREATE DATABASE discussion_forum;"
```

## Environment

Copy the example env file and adjust if needed:

```bash
cd Backend
cp .env.example .env
```

Default connection string:

```text
postgresql://postgres:postgres@localhost:5432/discussion_forum
```

## Install and run

```bash
cd Backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8080
```

On startup the app will:

1. Create all tables if they do not exist
2. Seed sample discussions in **Technology**, **Education**, **Sports**, and **Programming** when the discussions table is empty (author: `demo` / password: `demo1234`)

Health check: [http://localhost:8080/health](http://localhost:8080/health)

API base URL (for the frontend): `http://localhost:8080/api`

## Project layout

```text
Backend/
  main.py              # FastAPI app, CORS, startup init
  requirements.txt
  .env.example
  app/
    config.py          # Settings (DATABASE_URL from .env)
    database.py        # Engine, sessions, init_database()
    models.py          # SQLAlchemy models
    seed.py            # Sample discussions seed
    auth.py
    schemas.py
    services.py
    dependencies.py
```
