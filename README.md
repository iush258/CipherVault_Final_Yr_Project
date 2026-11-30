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
- Authenticated, user-owned file and folder operations
- Encrypted file sharing with `view` and `download` permissions
- Share expiration, owner-controlled revocation, and preview support
- Database-backed IDS events for authentication, OTP, recipient lookup, share violations, and ciphertext integrity failures
- Five-minute burst detection with temporary HTTP 429 throttling
- A personal IDS monitor in the user dashboard, backed by the authenticated API
- MinIO object storage for local development
- PostgreSQL metadata storage with Alembic migrations
- Honeypot endpoints for common scanner paths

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

1. A user registers, then verifies their email address with a six-digit OTP. OTPs expire after ten minutes, and resending is limited by a 60-second cooldown.
2. The browser generates the user's cryptographic key material and encrypts the private key locally before sending account data to the backend.
3. The browser generates an AES key and encrypts the selected file locally.
4. The encrypted file and its metadata are uploaded to the API.
5. The API stores the encrypted object in MinIO and metadata in PostgreSQL.
6. On download or preview, the API verifies the stored ciphertext checksum; the browser decrypts permitted content locally.
7. To share a file, the browser wraps its file key for a verified recipient. The share records a permission and expiry time; the owner can revoke it.
8. Authentication, OTP abuse, recipient lookups, forbidden share access, integrity mismatches, and decoy-path requests can be recorded as IDS events.

## File Sharing

- Only authenticated users can create and manage shares for files they own.
- A recipient must have a verified account. The browser wraps the file key for that recipient using the recipient's public key; the backend does not need the recipient's private key or the plaintext file key.
- Shares support `view` and `download` permissions. A view-only share can use the preview routes; attempts to download it are denied and recorded.
- Every share must have a future, timezone-aware expiry. Expired shares stop working, and a background cleanup marks expired shares as revoked. Owners can revoke access earlier.
- The backend records and rejects attempts to access a share as an unrelated user, use a revoked or expired share, download a view-only share, or modify a share the caller does not own.
- Share APIs include `GET /shares/incoming`, `GET /shares/outgoing`, `POST /files/{file_id}/shares`, and `DELETE /shares/{share_id}`. Preview and download use separate access routes so permission checks happen on the backend.

## Intrusion Detection and Honeypot

The backend stores structured rows in `ids_events`. Event records can include event type, severity, source IP, affected user when known, endpoint, timestamp, attempted email, and safe context. Passwords, OTP values, JWTs, and cryptographic keys are not event context.

Implemented security signals include:

- Failed sign-ins, incorrect OTP attempts, and OTP resend requests rejected during the cooldown.
- Recipient public-key lookup attempts, including whether a verified recipient was found.
- Share access and permission violations, plus attempts against expired or revoked shares.
- SHA-256 mismatches for stored ciphertext. A mismatch is recorded as high severity and the affected file is not returned.
- Requests to decoy paths: `/admin`, `/wp-admin`, `/phpmyadmin`, and `/.env`. These return 404 and generate a high-severity `honeypot_hit` event.

The IDS service evaluates events sharing an IP address or account in a five-minute window. Current single-signal thresholds are five failed logins, five incorrect OTP attempts, three cooldown rejections, ten recipient-key lookups, three share denials of the same type, one ciphertext mismatch, or one honeypot hit. Crossing a single-signal threshold creates a high-severity burst alert. Six or more relevant events across at least two event types create a critical alert. A recent burst alert causes protected routes that enforce IDS throttling to return `429 Too Many Requests` for up to five minutes.

The signed-in user's dashboard and IDS Monitor read `GET /ids/me`. This endpoint returns only events linked to that user, up to the last 30 days, plus summary counts and recent events. Honeypot hits and unknown-account attempts may have no user ID, so they are stored for investigation but are not shown in an individual user's dashboard. The IDS dashboard is account-scoped; it is not a global event viewer.

## Feature Verification

After applying database migrations and starting the API and frontend, these workflows can be checked manually:

1. Register an account, enter the emailed OTP, and sign in. A resend inside the 60-second cooldown should be rejected with HTTP 429 and logged.
2. Make several invalid sign-in attempts. Confirm associated events and summary counts appear in that signed-in account's dashboard and `/ids` monitor.
3. Share a file with a second verified account using each permission. Confirm view-only access can preview but cannot download; confirm expiration and owner revocation prevent later access.
4. Sign in as an unrelated account and try accessing a shared file. The request should be denied and the denial should be recorded for the requesting account.
5. Request a decoy path on the backend, such as `http://localhost:8000/wp-admin`. It should return 404 and create a `honeypot_hit` row in `ids_events`.

Backend unit tests are under `backend/tests`; run them from the `backend` directory with:

```bash
python -m unittest discover -s tests -v
```

## Repository Layout

```text
CipherVault_Final_Yr_Project/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # Authentication, files, folders, shares, IDS, and honeypot routes
│   │   ├── core/            # Configuration, security, and email
│   │   ├── database/        # Database session and base model
│   │   ├── models/          # SQLAlchemy models
│   │   ├── repositories/    # Database access
│   │   ├── schemas/         # API schemas
│   │   └── services/        # Encryption, hashing, storage, integrity, and IDS logic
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
- Node.js 20.9 or newer and npm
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

Generate a unique JWT signing secret and set `JWT_SECRET_KEY` in `backend/.env`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Keep the same secret across backend instances and do not commit it.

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

### Existing files are missing after upgrading

The ownership migration does not guess the owners of files and folders created before per-user ownership was added. Those records remain unassigned and are not returned by the authenticated API. Assign them to the correct user only after verifying ownership in the database.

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
