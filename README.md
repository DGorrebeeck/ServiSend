# ServiSend

SMS automation & website generation for Spanish-speaking local service businesses (plumbers, cleaners, contractors).

## What it does

- **Automated SMS sequences** — quote follow-ups, appointment reminders, Google review requests
- **Bilingual communication** — English/Spanish via DeepL
- **Business websites** — generated from templates with custom domains
- **Multi-tenant** — each business client gets their own isolated workspace

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Python + FastAPI |
| Scheduler | APScheduler (runs inside FastAPI, no separate worker) |
| Database | PostgreSQL via Supabase |
| Auth | Supabase Auth |
| Frontend | React + TypeScript + Tailwind CSS |
| SMS | Twilio |
| Translation | DeepL API |
| Payments | Stripe |
| Domains | Cloudflare |

## Setup

### Prerequisites

- Python 3.11 or newer — [python.org](https://www.python.org/downloads/)
- Node.js 18 or newer — [nodejs.org](https://nodejs.org/)
- A [Supabase](https://supabase.com) project
- Twilio, DeepL, and Stripe accounts (can be skipped initially for local dev)

### 1. Configure the backend

```
copy server\.env.example server\.env
```

Open `server\.env` and fill in:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DATABASE_URL=postgresql+asyncpg://postgres:password@db.your-project.supabase.co:5432/postgres

TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...

DEEPL_API_KEY=...

STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...

SECRET_KEY=some-random-string
```

### 2. Run the database migrations

In the Supabase dashboard → SQL Editor, run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

### 3. Start the backend

Double-click `start.bat` in the project root, or run it from a terminal:

```
start.bat
```

This will:
1. Create a Python virtual environment (first run only)
2. Install all dependencies
3. Start the FastAPI server on http://localhost:8000

API docs are available at **http://localhost:8000/docs**

The SMS scheduler starts automatically inside the server process and checks for pending messages every 60 seconds — no Redis or separate worker needed.

### 4. Start the frontend (optional for API-only dev)

```
cd client
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

## Project structure

```
servisend/
├── start.bat                  # Double-click to start the backend
├── client/                    # React frontend
│   └── src/
│       ├── pages/             # Route-level page components
│       ├── components/        # Shared UI components
│       ├── hooks/             # Custom React hooks
│       ├── lib/               # API client, Supabase client
│       └── store/             # Zustand state (auth, etc.)
├── server/                    # FastAPI backend
│   ├── .env.example           # Copy to .env and fill in
│   ├── requirements.txt
│   └── app/
│       ├── main.py            # App entrypoint + scheduler startup
│       ├── api/v1/routes/     # REST endpoints
│       ├── core/              # Config, database, Supabase clients
│       ├── models/            # SQLAlchemy ORM models
│       ├── schemas/           # Pydantic request/response schemas
│       ├── services/          # SMS, translation, billing logic
│       └── tasks/             # APScheduler + message sequence jobs
└── supabase/
    └── migrations/            # SQL schema — run once in Supabase dashboard
```

## How the SMS scheduler works

APScheduler runs inside the FastAPI process (no Redis, no Celery, no separate worker).

- On server startup, a job is registered to run `dispatch_pending_sequences` every 60 seconds
- When a job is created or completed in the API, `schedule_message_sequence` inserts rows into `message_sequences` with their future `scheduled_for` timestamps
- The scheduler polls for unsent sequences whose time has arrived and fires the Twilio SMS

To trigger a sequence manually from your code:

```python
from app.tasks.messages import schedule_message_sequence
await schedule_message_sequence(job_id="...", trigger_type="quote_sent")
```

Trigger types: `quote_sent` · `job_completed` · `appointment_created`
