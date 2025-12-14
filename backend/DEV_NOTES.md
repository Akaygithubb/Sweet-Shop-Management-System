Registration 409 (Email already exists)

- Symptom: frontend dev console shows 409 Conflict for `POST /api/auth/register` and the response contains `{ message: "Email already exists" }`.
- Root cause: the backend refuses to create a user if a user with the same email already exists. Prisma's unique constraint on `User.email` enforces this at the DB level.

How to reproduce

1. Create an account with `test@example.com` (via UI or curl).
2. Attempt to register again with the same email.
3. The backend returns HTTP 409 with message `Email already exists`.

Notes on fixes

- Frontend: catch HTTP 409 and show a friendly message and quick link to login (implemented in `src/components/Auth/Register.js`).
- Backend: double-check and handle Prisma unique constraint errors (P2002) and return 409; this covers any race conditions where a concurrent create slips past a prior existence check (implemented in `src/routes/auth.ts`).

Validation requirements (express-validator)

- The register endpoint requires:
  - `email` to be a valid email (returns 400 with `errors` array when invalid)
  - `password` to be at least 6 characters

- When validation fails, the server responds with 400 and JSON like:

  {
    "errors": [ { "msg": "Invalid email format", "param": "email", ... }, ... ]
  }

Frontend `Register` now surfaces these messages directly to the user.

Verification

- Start backend and frontend.
- Register a user via the UI or curl:

  curl -i -X POST $API_BASE/api/auth/register -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"pass"}'

- Register again with same email; you should get a 409 response.

Recommended next steps

- Add client-side debounce/validation to check existing email (optional UX improvement).
- Add tests that assert 409 returned for duplicate registration attempts.
