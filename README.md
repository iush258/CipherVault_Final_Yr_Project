# CipherVault

CipherVault is a zero-knowledge cloud storage application. Files are encrypted in the browser before upload, while the FastAPI backend manages accounts, metadata, authentication, email verification, and MinIO storage.

## Current Stack

- Frontend: Next.js, React, Tailwind CSS
- Backend: Python, FastAPI, SQLAlchemy, Alembic
- Database: PostgreSQL
- Object storage: MinIO
- Email: SMTP
- Cryptography: Web Crypto API, AES-GCM, ECDH, SHA-256

## Repository Layout

```text
backend/       FastAPI application, database models, services, and migrations
frontend/      Next.js application
docker-compose.yml
```

## Prerequisites

Install the following on the new device:

- Git
- Python 3.11 or newer
- Node.js 18 or newer and npm
- Docker Desktop (Windows/macOS) or Docker Engine plus Compose (Linux)

Docker is the recommended way to run PostgreSQL and MinIO on every platform. PostgreSQL and MinIO may also be installed natively, but the connection values must match the environment files below.

## 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd CipherVault_Final_Yr_Project
```

Do not commit real passwords, SMTP credentials, or API keys. The repository ignores `.env` files. Use the example files as templates.

## 2. Configure Docker Services

Copy the root Docker environment template:

### Linux and macOS

```bash
cp backend/.env.example .env
```

### Windows PowerShell

```powershell
Copy-Item backend\.env.example .env
```

Edit the root `.env` and set at least:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=ciphervault
PGADMIN_EMAIL=admin@ciphervault.com
PGADMIN_PASSWORD=change-this-password
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=change-this-password
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/ciphervault
```

Start PostgreSQL and MinIO:

```bash
docker compose up -d postgres minio
```

Useful service addresses:

- PostgreSQL: `localhost:5432`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`

The backend creates the `ciphervault-files` bucket when it starts.

## 3. Backend Setup

Open a new terminal and enter the backend directory:

```bash
cd CipherVault_Final_Yr_Project/backend
```

### Windows PowerShell

```powershell
py -3 -m venv .venv
\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

If PowerShell blocks activation, run:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

### macOS

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env`. The database, MinIO, and CORS values should normally be:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/ciphervault
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=change-this-to-the-minio-root-password
MINIO_BUCKET=ciphervault-files
MINIO_SECURE=False
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Add working SMTP settings so registration and resend can deliver OTP emails:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-sender@example.com
SMTP_PASSWORD=your-smtp-app-password
SMTP_FROM_EMAIL=your-sender@example.com
```

For Gmail, use an App Password rather than the normal account password. Never commit `backend/.env`.

Run the database migrations from the `backend` directory while the virtual environment is active:

```bash
alembic upgrade head
```

Start the API:

```bash
uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`. Interactive API documentation is at `http://localhost:8000/docs`.

## 4. Frontend Setup

Open a second terminal at the repository root and enter `frontend`:

```bash
cd CipherVault_Final_Yr_Project/frontend
```

Install dependencies on Windows, Linux, or macOS:

```bash
npm install
```

Create the frontend environment file:

### Windows PowerShell

```powershell
Copy-Item .env.example .env.local
```

### Linux and macOS

```bash
cp .env.example .env.local
```

Confirm `.env.local` contains:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000` in a browser.

## Email Verification Flow

1. Register a new user.
2. The backend generates a six-digit OTP and sends it through SMTP.
3. Enter the OTP on `/verify-email?email=<email>`.
4. The backend validates the OTP and its ten-minute expiry.
5. Resend is locked for 60 seconds after each email. The lock is stored in PostgreSQL, so refreshing the page cannot bypass it.
6. Unverified users cannot log in.

## Common Commands

Run from the repository root unless noted:

```bash
# Stop Docker services
docker compose down

# View Docker logs
docker compose logs -f postgres minio

# Backend syntax check
cd backend
python -m compileall -q app

# Show migration state
alembic current

# Frontend development server
cd ../frontend
npm run dev
```

## Troubleshooting

### `column users.otp_sent_at does not exist`

The model is newer than the database. Run:

```bash
cd backend
source .venv/bin/activate  # Linux/macOS
alembic upgrade head
```

On Windows PowerShell, activate with `\.venv\Scripts\Activate.ps1` instead.

### `SMTP_* is not configured`

Add all SMTP variables to `backend/.env` and restart the backend.

### `password authentication failed for user postgres`

Make sure the password in `DATABASE_URL` matches the PostgreSQL password in the root `.env`. If Docker was initialized with older credentials, remove the existing volume only when its data can be discarded:

```bash
docker compose down -v
docker compose up -d postgres minio
```

### Port already in use

Stop the process using port `3000`, `8000`, `5432`, or `9000`, or change the corresponding Docker/frontend configuration.

## GitHub Push Checklist

Before pushing:

```bash
git status
git diff --check
```

Confirm that no `.env` file, SMTP password, database password, or private key is staged. Then commit and push:

```bash
git add README.md backend/app backend/alembic/versions/20260906_add_otp_sent_at.py frontend/src/pages
git commit -m "Fix email verification and resend cooldown"
git push origin main
```

The current code is ready to push after the migration file and README are included in the commit. Apply `alembic upgrade head` on each new deployment before starting the backend.
