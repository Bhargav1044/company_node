# GST Manager

GST Manager is implemented as a `Flask + Jinja2 + plain CSS` application that connects directly to the existing Supabase PostgreSQL database. The schema in `supabase/migration.sql` stays unchanged.

## Features

- Dashboard counts for GSTR1/Form 3B, GSTR9/9C, CMP-08, and GSTR4
- Add, search, update, and view flows for GSTR1/Form 3B and CMP-08
- ARN update flows for GSTR1, Form 3B, GSTR9, CMP-08, and GSTR4
- Session-backed admin password confirmation for overwriting existing ARN data
- Minimal vanilla JavaScript for inline table search, refresh, and dependent month/quarter dropdowns

## Setup

1. Create and activate a Python virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and configure:

```bash
DATABASE_URL=your_supabase_postgres_connection_string
FLASK_SECRET_KEY=your_secret_key
ADMIN_PASSWORD=Amit
```

4. Start the app:

```bash
python app.py
```

5. Open `http://127.0.0.1:5000`.

## Tests

```bash
pytest
```

## Main Directories

- `app.py` Flask entrypoint
- `gst_manager/` application package
- `templates/` Jinja templates
- `static/` CSS and JavaScript assets
- `tests/` pytest suite
