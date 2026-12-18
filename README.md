# InterviewPrep AI

A full-stack AI-powered mock interview preparation platform built with **Next.js App Router**, **Neon PostgreSQL**, **Prisma ORM**, **Tailwind CSS**, **Recharts**, and **Google Gemini API**.

---

## 1. Project Overview

InterviewPrep AI helps university students, fresh graduates, and job seekers rehearse role-specific interviews, receive structured AI evaluations across five weighted criteria, track longitudinal progress with interactive analytics, and collaborate with human reviewers and platform administrators.

## 2. Key Features

- **Role-Based Workspaces (`USER`, `WORKER`, `ADMIN`)**:
  - **Student (`/dashboard`)**: Personalized overview, profile & skills management, persistent avatar upload adapter, AI interview generator, one-question-at-a-time mock interview room with save/resume support, weighted AI evaluation & improved sample answers, searchable interview history, performance analytics charts, and account/notification settings.
  - **Reviewer (`/worker`)**: Assigned interview sessions, status updates (`Pending` -> `In review` -> `Completed`), question quality flagging & improvement suggestions, manual answer evaluations alongside AI feedback, and review history.
  - **Administrator (`/admin`)**: Platform overview & growth charts, full User management (view, edit, activate/deactivate, suspend, delete), secure Worker onboarding & task assignment, Job Role CRUD, Question Bank & AI review queue CRUD, Platform Session inspection & reviewer assignment, Reports, and Platform Settings.
- **Google Gemini AI Integration**:
  - Server-only structured JSON generation (`src/lib/ai/gemini.js`) validated with Zod.
  - Five-dimension weighted answer scoring computed on the server:
    - Relevance (`25%`)
    - Technical Accuracy (`30%`)
    - Clarity (`20%`)
    - Completeness (`15%`)
    - Communication (`10%`)
  - Safe failure handling: submitted answers are preserved in Neon if AI evaluation fails, with one-click retry.
- **Security**:
  - Password hashing with `bcryptjs` (12 salt rounds).
  - Signed HTTP-only session cookies (`jose` HS256) with `src/middleware.js` route protection and server-side RBAC + ownership checks on every API route.
  - Sliding-window rate limiting on authentication and AI endpoints.
  - Token-based password reset (`PasswordResetToken` with SHA-256 hashed tokens).

## 3. Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, JavaScript / JSX, Tailwind CSS v4, Lucide React, Recharts, TanStack Query, Sonner
- **Backend**: Next.js Route Handlers (`src/app/api/**`), Zod validation
- **Database & ORM**: Neon Serverless PostgreSQL + Prisma 6 (`@prisma/client`)
- **Authentication**: `bcryptjs` + `jose` HTTP-only cookies
- **AI**: Google Gemini REST API (`gemini-2.5-flash` configurable via `GEMINI_MODEL`)
- **Testing**: Vitest + Testing Library

## 4. Project Structure

```text
├── prisma/
│   ├── schema.prisma          # Relational PostgreSQL schema
│   └── seed.js                # Idempotent seed & admin bootstrap script
├── docs/
│   ├── API.md                 # REST API route documentation
│   └── DATABASE.md            # Relational database schema & ERD notes
├── src/
│   ├── app/                   # Next.js App Router pages, layouts, and API routes
│   │   ├── api/               # Route Handlers (auth, profile, interviews, ai, admin, worker)
│   │   ├── dashboard/         # Student workspace
│   │   ├── admin/             # Administrator workspace
│   │   ├── worker/            # Reviewer workspace
│   │   └── (public pages)     # /, /features, /about, /contact, /login, /register, /reset-password
│   ├── components/            # Reusable UI, charts, forms, layout, and shadcn primitives
│   ├── config/                # Navigation & role path rules
│   ├── context/               # AuthContext & ThemeContext
│   ├── hooks/                 # useForm, useServiceQuery, use-mobile
│   ├── layouts/               # PublicLayout, AuthLayout, DashboardLayout
│   ├── lib/                   # Server-only Prisma, auth, rate limiter, Gemini AI, storage adapter
│   ├── services/              # Frontend API service layer
│   ├── utils/                 # Formatting and validation helpers
│   └── middleware.js          # Server-side route protection & RBAC enforcement
├── .env.example               # Required environment variables template
├── next.config.mjs            # Next.js config & security headers
└── package.json
```

## 5. Installation Instructions

```bash
npm install
```

## 6. Environment Setup

Copy `.env.example` to `.env` (for Prisma CLI) and `.env.local` (or keep `.env` locally — never commit either):

```bash
cp .env.example .env
```

Fill in the required variables:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon **pooled** PostgreSQL connection string (`-pooler` host, `?sslmode=require&pgbouncer=true`) |
| `DIRECT_URL` | Neon **direct** PostgreSQL connection string (non-pooler host, `?sslmode=require`) used by Prisma migrations |
| `AUTH_SECRET` | Random 32+ character secret for signing session cookies |
| `APP_URL` | Base URL (`http://localhost:3000` locally, your Vercel URL in production) |
| `GEMINI_API_KEY` | Server-side Google Gemini API key from Google AI Studio |
| `GEMINI_MODEL` | Gemini model name (default: `gemini-2.5-flash`) |
| `ALLOW_AI_FALLBACK` | Optional `"true"` / `"false"` (default `"false"`) for curated fallback questions if Gemini is unreachable |
| `ADMIN_BOOTSTRAP_NAME` | Initial admin display name for `prisma/seed.js` |
| `ADMIN_BOOTSTRAP_EMAIL` | Initial admin email for `prisma/seed.js` |
| `ADMIN_BOOTSTRAP_PASSWORD` | Initial admin password (`>= 8` chars, never commit) |
| `BLOB_READ_WRITE_TOKEN` | Optional Vercel Blob token for persistent avatar uploads |
| `CLOUDINARY_*` | Alternative persistent avatar storage (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) |
| `RESEND_API_KEY` | Optional Resend key for sending password reset emails in production |

## 7. Neon Database Setup

1. Create a project in the [Neon Console](https://console.neon.tech).
2. Copy the **Pooled connection** string into `DATABASE_URL` (append `&pgbouncer=true` if not present).
3. Copy the **Direct connection** string into `DIRECT_URL`.

## 8. Prisma Migration Commands

```bash
# Generate Prisma Client
npm run db:generate

# Create and apply migrations during development
npm run db:migrate

# Apply existing migrations in production / CI
npm run db:deploy
```

## 9. Admin Bootstrap Instructions

Set `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, and `ADMIN_BOOTSTRAP_NAME` in `.env`, then run:

```bash
npm run db:seed
```

This idempotently seeds default `JobRole` records, curated `Question` records, default `PlatformSetting`, and creates the initial `ADMIN` user securely without any hardcoded public password.

## 10. Gemini API Setup

1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. Set `GEMINI_API_KEY` and `GEMINI_MODEL="gemini-2.5-flash"` in `.env`.
3. Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`. All AI calls stay inside `src/lib/ai/gemini.js`.

## 11. Development Commands

```bash
npm run dev
```

Open `http://localhost:3000`.

## 12. Testing & Linting Commands

```bash
# Run unit and integration tests
npm test

# Run ESLint
npm run lint
```

## 13. Production Build Commands

```bash
npm run build
npm run start
```

## 14. Vercel Deployment Instructions

1. Push your repository to GitHub (ensure `.env` and `.env.local` are gitignored).
2. In **Vercel**, import the GitHub repository.
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables** (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `APP_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and optional `BLOB_READ_WRITE_TOKEN` or `CLOUDINARY_*`, `RESEND_API_KEY`).
4. Set Build Command to `npm run build` (which runs `prisma generate && next build`) or `npx prisma migrate deploy && npm run build` if deploying migrations from Vercel.
5. Deploy and verify `/api/auth/session`, registration, login, and AI interview generation.

## 15. Known Limitations

- **Rate Limiting**: Uses an in-memory sliding window per server instance; for multi-region high-scale deployments, swap `src/lib/rateLimit.js` to Redis/Upstash.
- **Email Delivery**: Without `RESEND_API_KEY`, forgot-password operates in documented development mode (logging the reset URL locally) and returns HTTP `501` in production rather than pretending an email was sent.
- **Avatar File Uploads**: Requires either `BLOB_READ_WRITE_TOKEN` (Vercel Blob) or `CLOUDINARY_*` environment variables because Vercel serverless filesystems are ephemeral.
