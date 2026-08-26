# CipherVault

> **Zero-Knowledge Secure Cloud Storage and Encrypted File Sharing System**

## Overview

CipherVault is a secure cloud storage and encrypted file-sharing system that follows a **Zero-Knowledge Architecture**, ensuring that only authorized users can access their files. All files are encrypted on the client side using **AES-256** before being uploaded to the cloud, preventing the server from viewing or decrypting user data.

The system uses **Elliptic Curve Cryptography (ECC)** for secure key management and **Proxy Re-Encryption (PRE)** for secure file sharing without exposing encryption keys. **SHA-256** hashing is used to verify file integrity, while a **honeypot-based intrusion detection system** monitors suspicious activities such as brute-force attacks and SQL injection attempts. The backend is developed using **Python (FastAPI)**, with encrypted files stored on **AWS S3/Firebase Storage** and metadata maintained in a database.

---

# Features

- Client-side AES-256 encryption
- Zero-Knowledge Architecture
- Secure File Upload & Download
- ECC-based Public/Private Key Management
- Proxy Re-Encryption for Secure File Sharing
- SHA-256 File Integrity Verification
- Honeypot-based Intrusion Detection System
- JWT Authentication
- Role-Based Access Control
- File Sharing & Access Revocation
- Cloud Storage Integration (AWS S3/Firebase)

---

# Tech Stack

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- Axios

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy
- Uvicorn

### Database
- PostgreSQL / MySQL

### Cloud Storage
- AWS S3 / Firebase Storage / MinIO for development

### Cryptography
- AES-256
- ECC
- Proxy Re-Encryption
- SHA-256

### Authentication
- JWT
- Passlib (Password Hashing)

---

# Project Structure

```
CipherVault/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── requirements.txt
│   ├── .env
│   │
│   ├── routes/
│   │   ├── auth.py
│   │   ├── files.py
│   │   ├── sharing.py
│   │   ├── revoke.py
│   │   └── admin.py
│   │
│   ├── controllers/
│   │   ├── auth_controller.py
│   │   ├── file_controller.py
│   │   ├── share_controller.py
│   │   └── user_controller.py
│   │
│   ├── services/
│   │   ├── aes_service.py
│   │   ├── ecc_service.py
│   │   ├── pre_service.py
│   │   ├── hash_service.py
│   │   ├── storage_service.py
│   │   ├── jwt_service.py
│   │   └── honeypot_service.py
│   │
│   ├── middleware/
│   │   ├── auth.py
│   │   ├── logger.py
│   │   └── rate_limiter.py
│   │
│   ├── database/
│   │   ├── db.py
│   │   ├── models.py
│   │   └── migrations/
│   │
│   ├── uploads/
│   ├── logs/
│   └── tests/
│
├── docs/
├── README.md
├── LICENSE
└── .gitignore
```

---

# System Workflow

1. User registers and logs in.
2. ECC public/private key pair is generated.
3. User uploads a file.
4. AES-256 key is generated.
5. File is encrypted locally.
6. AES key is encrypted using the user's public key.
7. Encrypted file is stored in AWS S3/Firebase.
8. Metadata and encrypted key are stored in the database.
9. Owner shares the file.
10. Proxy Re-Encryption securely transforms the encrypted key.
11. Recipient decrypts the AES key using their private key.
12. SHA-256 verifies file integrity before opening.

---

# Installation & Setup (New Device)

## Prerequisites

Install the following:

- Python 3.11+
- Node.js (18+)
- npm
- Git
- PostgreSQL/MySQL
- AWS Account (S3) or Firebase Project

---

## 1. Clone Repository

```bash
git clone https://github.com/yourusername/CipherVault.git
cd CipherVault
```

---

## 2. Backend Setup

Navigate to backend folder.

```bash
cd backend
```

Create a virtual environment.

**Windows**

```bash
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install dependencies.

```bash
pip install -r requirements.txt
```

---

## 3. Configure Environment Variables

Create a `.env` file inside the backend folder.

```env
DATABASE_URL=postgresql://username:password@localhost/ciphervault

SECRET_KEY=your-secret-key

AWS_ACCESS_KEY=xxxxxxxx

AWS_SECRET_KEY=xxxxxxxx

AWS_BUCKET_NAME=your-bucket

AWS_REGION=ap-south-1

JWT_SECRET=your-jwt-secret

ENCRYPTION_MODE=AES256
```

---

## 4. Create Database

Create the database.

Example (PostgreSQL):

```sql
CREATE DATABASE ciphervault;
```

Run migrations or create tables.

```bash
python create_tables.py
```

or

```bash
alembic upgrade head
```

---

## 5. Run Backend

```bash
uvicorn app:app --reload
```

Backend will start at:

```
http://localhost:8000
```

---

## 6. Frontend Setup

Open a new terminal.

```bash
cd frontend
```

Install packages.

```bash
npm install
```

Create `.env`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Run React application.

```bash
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

## 7. Verify Installation

- Register a new account.
- Upload a sample file.
- Verify encrypted upload.
- Share the file with another user.
- Download and verify SHA-256 integrity.

---

# Required Python Packages

```text
fastapi
uvicorn
sqlalchemy
psycopg2-binary
python-dotenv
python-jose
passlib[bcrypt]
cryptography
pycryptodome
boto3
pydantic
alembic
```

Install them using:

```bash
pip install -r requirements.txt
```

---

# Future Enhancements

- Multi-Factor Authentication (MFA)
- Folder Sharing
- File Versioning
- Blockchain-based Audit Logs
- AI-powered Intrusion Detection
- Secure Mobile Application

---

# Authors

- Amisha Nishankar
- Anamika Ghosh
- Chaitali Matte
- Anshika Borkar
- Kajal Warthi
- Atharva Gaddalwar
- Amey Sawaikar
- Ayush Kulmate

**Department of Computer Science & Engineering**

**KDK College of Engineering, Nagpur**

**Academic Year 2026–27**
