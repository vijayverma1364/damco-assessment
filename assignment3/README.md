# Assignment 3 - Refactor (Modular Secure API)

This is a secure refactor of the original single-file `index.js` implementation.

## Endpoints (same functionality)
- `POST /createUser` - create a user (`username`, `password`)
- `POST /login` - login (`username`, `password`)
- `GET /users` - list users (non-sensitive fields only)

## Project Structure
- `src/routes/` - Express route definitions
- `src/controllers/` - Request/response handlers
- `src/services/` - Business logic (hashing/auth/listing)
- `src/db/` - SQLite initialization + query helpers
- `src/config/` - Environment configuration

## Security improvements
- Prevents SQL injection by using parameterized SQL (`?` placeholders).
- Hashes passwords with `bcrypt` (stored as a hash in the `password` column).
- Validates request inputs with `express-validator`.
- Returns proper HTTP status codes (`201`, `200`, `401`, `403`, `400`, `409`, `500`).
- Avoids leaking password data in API responses.

## Run
From `basic-api-master/`:
```bash
npm install
npm start
```

Environment variables:
- `PORT` (default: `3000`)
- `DB_PATH` (default: `assignment3/data.assignment3.db`)
- `BCRYPT_ROUNDS` (default: `12`)

