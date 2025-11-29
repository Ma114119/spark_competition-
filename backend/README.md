# Backend - Online Shopping API

## Quick Start

### 1. Create Database
Create `online_shopping` database in pgAdmin

### 2. Configure Environment
Edit `backend/.env` file:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=online_shopping
DB_USER=postgres
DB_PASSWORD=ansi114119
```

### 3. Run Migrations
```bash
npm run migrate
```

This creates all database tables automatically.

### 4. Start Server
```bash
npm run dev
```

Server runs on: http://localhost:5001

## Test Connection

```bash
node test-connection.js
```

## API Endpoints

- `GET /health` - Health check
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

## Database Schema

See `DATABASE_SCHEMA.md` for complete table structure.
