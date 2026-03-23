# Assignment 1 - Secure User API

## Endpoints
- `POST /users` - create user (`username`, `email`, `password`)
- `GET /users/:id` - retrieve public user details
- Bonus: `POST /auth/login` - returns a JWT token (`username`, `password`)
- Bonus: `GET /users/:id/secure` - JWT-protected user details for the same `id`

## Run
From `basic-api-master/`:
```bash
node assignment1/src/server.js
```

Environment variables (optional):
- `PORT` (default: `3001`)
- `DB_PATH` (default: `assignment1/data.assignment1.db`)
- `JWT_SECRET` (required for the JWT bonus routes)
- `BCRYPT_ROUNDS` (default: `12`)

## Security best practices implemented
- Passwords are stored as salted hashes using `bcrypt` (`password_hash`), never as plaintext.
- All SQL is executed with parameterized queries (no string interpolation), reducing SQL injection risk.
- Request input is validated with `express-validator` and invalid inputs return `400`.
- Authenticated JWT routes return `401` for missing/invalid tokens and `403` when access is not allowed.
- Only non-sensitive fields (`id`, `username`, `email`) are returned from user lookup endpoints.

