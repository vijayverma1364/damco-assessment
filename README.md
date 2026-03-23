# basic-api-master (3 assignments)

This repository contains solutions for:
1. Assignment 1: Secure user REST API (Express + SQLite)
2. Assignment 2: Log Analyzer (Python)
3. Assignment 3: Refactor the provided Express API into a modular, secure project

## How to run

### Assignment 1 (Secure User API)
```bash
node assignment1/src/server.js
```
Endpoints:
- `POST /users`
- `GET /users/:id`
Bonus:
- `POST /auth/login` (returns JWT)
- `GET /users/:id/secure` (JWT-protected)

### Assignment 2 (Log Analyzer)
```bash
node assignment2/log_analyzer.js --input path/to/sample_server_log.txt
```
Bonus REST:
```bash
node assignment2/log_analyzer.js --input path/to/sample_server_log.txt --serve --port 8000
curl http://localhost:8000/alerts
```

### Assignment 3 (Refactor)
```bash
npm install
npm start
```
Endpoints:
- `POST /createUser`
- `POST /login`
- `GET /users`

## Security notes (high level)
- Passwords are stored using `bcrypt` hashes (never plaintext).
- All SQL statements use parameterized queries (prevents SQL injection).
- Inputs are validated (with `express-validator` for the Node APIs).
- API responses use appropriate HTTP status codes and avoid leaking sensitive fields.

