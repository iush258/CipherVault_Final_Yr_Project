# CipherVault
> Zero-Knowledge Secure Cloud Storage and Encrypted File Sharing System

CipherVault is a secure cloud-storage application that encrypts files in the browser before upload. The FastAPI backend manages users, authentication, email verification, file metadata, and object storage without receiving plaintext file contents.

## Features

- Client-side AES-GCM encryption before upload
- Zero-knowledge-oriented file storage
- Secure file upload, download, update, and deletion
- ECC-based key management in the browser
- SHA-256 integrity verification
- JWT authentication and protected API routes
- Email verification with expiring OTPs and resend cooldown
- Folder creation and file organization
- MinIO object storage for local development
- PostgreSQL metadata storage with Alembic migrations
- Honeypot-based intrusion detection

## Technology Stack

### Frontend

- Next.js 16
- React 19
- JavaScript
- Axios
- Tailwind CSS
- Web Crypto API

### Backend

- Python 3.11+
- FastAPI
- SQLAlchemy
- Alembic
- Pydantic Settings
- JWT authentication
- SMTP email delivery

### Infrastructure

- PostgreSQL 17
- MinIO
- Docker Compose

## How It Works

1. A user registers and verifies their email address with a six-digit OTP.
2. The browser generates the user's cryptographic key material.
3. The browser generates an AES key and encrypts the selected file locally.
4. The encrypted file and its metadata are uploaded to the API.
5. The API stores the encrypted object in MinIO and metadata in PostgreSQL.
6. On download, the encrypted object is retrieved and decrypted in the browser.
7. SHA-256 is used to verify file integrity before the file is opened.

## Repository Layout

```text
CipherVault_Final_Yr_Project/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Authentication, files, and folders
│   │   ├── core/            # Configuration, security, and email
│   │   ├── database/        # Database session and base model
│   │   ├── models/          # SQLAlchemy models
│   │   ├── repositories/    # Database access
│   │   ├── schemas/         # API schemas
│   │   └── services/        # Encryption, hashing, storage, and files
│   ├── alembic/             # Database migrations
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/app/             # Next.js routes and pages
│   ├── src/components/      # Shared UI components
│   ├── src/context/         # Authentication, files, and theme state
│   ├── src/services/        # API and cryptography clients
│   ├── .env.example
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Git
- Python 3.11 or newer
- Node.js 18 or newer and npm
- Docker Desktop, or Docker Engine with Docker Compose
- An SMTP account for email verification

## Installation

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd CipherVault_Final_Yr_Project
```

Do not commit `.env` files, passwords, SMTP credentials, API keys, or private keys.

### 2. Configure environment variables

Create the root environment file used by Docker.

#### Linux and macOS

```bash
cp backend/.env.example .env
```

#### Windows PowerShell

```powershell
Copy-Item backend\.env.example .env
```

Edit the root `.env` and set values similar to these:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=change-this-password
POSTGRES_DB=ciphervault
PGADMIN_EMAIL=admin@ciphervault.com
PGADMIN_PASSWORD=change-this-password
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=change-this-password
DATABASE_URL=postgresql+psycopg://postgres:change-this-password@localhost:5432/ciphervault
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=change-this-password
MINIO_BUCKET=ciphervault-files
MINIO_SECURE=False
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Create the backend environment file as well:

```bash
cp backend/.env.example backend/.env
```

Make sure `backend/.env` contains the same database and MinIO connection values. Add SMTP settings for registration and OTP delivery:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-sender@example.com
SMTP_PASSWORD=your-smtp-app-password
SMTP_FROM_EMAIL=your-sender@example.com
```

For Gmail, use an App Password instead of the normal account password.

### 3. Start PostgreSQL and MinIO

From the repository root:

```bash
docker compose up -d postgres minio
```

Service addresses:

- PostgreSQL: `localhost:5432`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`
- pgAdmin: `http://localhost:5050`

The application creates the `ciphervault-files` bucket when the storage service starts.

### 4. Set up the backend

#### Linux and macOS

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

#### Windows PowerShell

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then activate the environment again.

The API is available at `http://localhost:8000`. OpenAPI documentation is available at `http://localhost:8000/docs`.

### 5. Set up the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env.local
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

Confirm it contains:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start Next.js:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Email Verification

1. Register a new account.
2. The backend sends a six-digit OTP through SMTP.
3. Enter the OTP at `/verify-email?email=<email>`.
4. The OTP expires after ten minutes.
5. Resending an OTP is limited by a 60-second cooldown stored in PostgreSQL.
6. Unverified users cannot log in.

## Useful Commands

```bash
# Stop all Docker services
docker compose down

# Stop services and remove their data volumes
docker compose down -v

# Follow PostgreSQL and MinIO logs
docker compose logs -f postgres minio

# Check backend Python syntax
cd backend
python -m compileall -q app

# Show the current migration
alembic current

# Start the frontend
cd ../frontend
npm run dev
```

## Troubleshooting

### `column users.otp_sent_at does not exist`

The database is missing a migration. From `backend`, activate the virtual environment and run:

```bash
alembic upgrade head
```

### `SMTP_* is not configured`

Add all SMTP variables to `backend/.env`, then restart the backend.

### `password authentication failed for user postgres`

Ensure the password in `DATABASE_URL` matches `POSTGRES_PASSWORD`. If the existing Docker volume can be discarded, recreate it:

```bash
docker compose down -v
docker compose up -d postgres minio
```

### A port is already in use

Stop the process using port `3000`, `8000`, `5432`, `9000`, or `9001`, or change the relevant service configuration.

## Development Checks

Before pushing changes:

```bash
git status
git diff --check
cd backend && python -m compileall -q app
cd ../frontend && npm run build
```

Confirm that no environment file, credential, private key, or generated build directory is staged.

## Future Enhancements

- Multi-factor authentication
- File versioning
- Expanded file-sharing and access-revocation workflows
- Blockchain-based audit logs
- Mobile application

## Authors

- Amisha Nishankar
- Anamika Ghosh
- Chaitali Matte
- Anshika Borkar
- Kajal Warthi
- Atharva Gaddalwar
- Amey Sawaikar
- Ayush Kulmate

Department of Computer Science & Engineering

KDK College of Engineering, Nagpur

Academic Year 2026-27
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
