# API Reference — InterviewPrep AI

All endpoints are served under `/api/*` via Next.js App Router Route Handlers. Authenticated endpoints validate the signed HTTP-only `ip_session` cookie and enforce server-side role and ownership checks.

## Authentication
- `POST /api/auth/register` — Register a new `USER` account and profile (rate-limited).
- `POST /api/auth/login` — Authenticate with email + password and set HTTP-only session cookie (rate-limited).
- `POST /api/auth/logout` — Clear session cookie.
- `GET /api/auth/session` — Return the authenticated user and profile, or `null`.
- `POST /api/auth/forgot-password` — Generate a 30-minute SHA-256 hashed reset token (rate-limited).
- `POST /api/auth/reset-password` — Validate reset token and update password hash (rate-limited).

## Profile & User Settings
- `GET /api/profile` — Fetch signed-in user profile.
- `PUT /api/profile` | `PATCH /api/profile` — Update permitted profile fields, skills, and bio.
- `POST /api/profile/avatar` — Upload avatar (`image/jpeg`, `image/png`, `image/webp`, `<= 2MB`) to Vercel Blob or Cloudinary.
- `POST /api/users/me/password` — Verify current password and update to a new password.
- `GET /api/users/me/preferences` | `PUT /api/users/me/preferences` — Read/update notification preferences.
- `GET /api/notifications` | `PATCH /api/notifications` — List or mark notifications as read.
- `POST /api/contact` — Submit public contact inquiry (rate-limited).

## Job Roles & Questions
- `GET /api/jobs` — List job roles with question/session counts.
- `POST /api/jobs` — *(ADMIN)* Create a job role.
- `PUT /api/jobs/[id]` | `PATCH /api/jobs/[id]` | `DELETE /api/jobs/[id]` — *(ADMIN)* Update or safely delete a job role.
- `GET /api/questions` — List questions with optional filters (`category`, `difficulty`, `jobRole`, `search`).
- `POST /api/questions` — *(ADMIN)* Create a curated question.
- `PUT /api/questions/[id]` | `PATCH /api/questions/[id]` | `DELETE /api/questions/[id]` — *(ADMIN)* Update, approve, reject, or delete a question.
- `GET /api/questions/saved` | `POST /api/questions/saved` — Read or save study questions for the signed-in user.
- `DELETE /api/questions/saved/[id]` — Delete a saved study question.

## AI & Interviews
- `POST /api/ai/generate` — Generate study questions via Google Gemini (rate-limited, Zod-validated).
- `POST /api/ai/evaluate` — Evaluate or retry AI evaluation for specific answers in a user's session.
- `GET /api/interviews` — List signed-in user's interview sessions.
- `POST /api/interviews` — Create a new interview session with Gemini-generated questions stored in Neon.
- `GET /api/interviews/[id]` | `PUT /api/interviews/[id]` — Fetch active interview questions/saved answers or cancel session.
- `POST /api/interviews/[id]/answers` — Save/update answer for a specific `questionOrder`.
- `POST /api/interviews/[id]/complete` — Evaluate answers via Gemini, compute weighted scores, and complete session.
- `GET /api/interviews/[id]/results` — Fetch full session breakdown, 5 criteria scores, feedback, and worker reviews.
- `GET /api/analytics` — Compute student dashboard metrics, trend lines, radar breakdown, and recommendations from Neon.

## Admin
- `GET /api/admin/reports` — Platform KPIs, monthly activity, score distribution, top job roles, and worker review counts.
- `GET /api/admin/users` | `POST /api/admin/users` — List/filter or create student accounts.
- `PUT /api/admin/users/[id]` | `PATCH /api/admin/users/[id]` | `DELETE /api/admin/users/[id]` — Update status (`ACTIVE`/`INACTIVE`/`SUSPENDED`) or delete user.
- `GET /api/admin/workers` | `POST /api/admin/workers` — List workers or create a worker account securely.
- `PUT /api/admin/workers/[id]` | `PATCH /api/admin/workers/[id]` — Update worker details or status.
- `POST /api/admin/workers/[id]/assignments` — Assign a review task or interview session to a worker.
- `GET /api/admin/sessions` — List all platform sessions with reviewer info and Q&A summary.
- `GET /api/admin/settings` | `PUT /api/admin/settings` — Read/update platform-wide settings.

## Worker
- `GET /api/worker/overview` — Worker stats, weekly review chart, recent activity, and next-up assignments.
- `GET /api/worker/sessions` — List sessions assigned to the signed-in worker.
- `PUT /api/worker/assignments/[id]` — Update assignment status (`Pending`, `In review`, `Completed`).
- `GET /api/worker/questions` | `POST /api/worker/questions` — View assigned question sets, flag poor questions, or submit wording suggestions.
- `GET /api/worker/evaluations` | `POST /api/worker/evaluations` — View pending answers/AI summaries and submit human score & feedback.
- `GET /api/worker/reviews` — List completed reviews by the signed-in worker.
