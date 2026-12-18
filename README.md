# InterviewPrep AI

> **Prepare Smarter. Interview Better. Get Hired.**
> A full-stack, role-based AI mock interview preparation platform built with **Next.js 15 App Router**, **Neon Serverless PostgreSQL**, **Prisma ORM**, **Tailwind CSS v4**, **Recharts**, and **Groq / Google Gemini AI**.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Features by Role](#2-features-by-role)
3. [AI Question Generation & Weighted Evaluation](#3-ai-question-generation--weighted-evaluation)
4. [Technology Stack](#4-technology-stack)
5. [Security Architecture](#5-security-architecture)
6. [Project Structure](#6-project-structure)
7. [Quick Start (Local Setup)](#7-quick-start-local-setup)
8. [Environment Variables](#8-environment-variables)
9. [Neon Database & Admin Bootstrap](#9-neon-database--admin-bootstrap)
10. [Available Scripts](#10-available-scripts)
11. [Testing & Verification](#11-testing--verification)
12. [Deploying to Vercel](#12-deploying-to-vercel)
13. [Documentation & Known Limitations](#13-documentation--known-limitations)

---

## 1. Overview

**InterviewPrep AI** helps university students, fresh graduates, and job seekers practise realistic mock interviews tailored to their field, target job role, experience level, and difficulty. Every submitted answer is stored in PostgreSQL and evaluated across five weighted dimensions, producing actionable feedback, sample improved answers, and longitudinal analytics—backed by human reviewer workflows and full administrative controls.

---

## 2. Features by Role

The application enforces strict separation across three dedicated workspaces, with role selection on `/login` and `/register`:

| Role | Workspace | Capabilities |
|---|---|---|
| **Student (`USER`)** | `/dashboard` | Self-registration, profile & skills editor, persistent avatar upload adapter, AI study question generator & saved bank, AI mock interview setup & room (save/resume/timer/progress), detailed AI evaluation results, searchable interview history, Recharts performance analytics, notification & theme settings. |
| **Reviewer (`WORKER`)** | `/worker` | Assigned review sessions, status management (`Pending` → `In review` → `Completed`), question-set quality review (flagging poor AI questions & suggesting improvements), side-by-side manual answer scoring & feedback alongside AI evaluations, review history. |
| **Admin (`ADMIN`)** | `/admin` | Platform KPIs & growth analytics, User management (view, edit, activate/deactivate, suspend, delete), secure Worker provisioning & session/task assignment, Job Role CRUD, Question Bank CRUD & AI review queue (approve/edit/reject/remove), Platform Session inspection, Reports, and Platform Settings. |

Public pages (`/`, `/features`, `/about`, `/contact`) and authentication pages (`/login`, `/register`, `/reset-password`) are available to visitors.

---

## 3. AI Question Generation & Weighted Evaluation

All AI calls execute strictly on the server inside [`src/lib/ai/gemini.js`](src/lib/ai/gemini.js) and validate structured JSON outputs with **Zod**:

- **Primary AI Provider**: **Groq** (`GROQ_API_KEY`, configurable model via `model` or `GROQ_MODEL`, e.g. `openai/gpt-oss-20b`).
- **Secondary / Optional Provider**: **Google Gemini** (`GEMINI_API_KEY`, `GEMINI_MODEL`), automatically used if `GROQ_API_KEY` is not set.
- **Resilient Answer Preservation**: Candidate answers are saved in Neon before evaluation runs. If an AI call fails or times out, answers are never lost and can be retried individually or per session via `POST /api/ai/evaluate`.
- **Server-Side Scoring Rubric** (every criterion `0–100`):

| Criterion | Weight | What It Measures |
|---|---|---|
| **Relevance** | 25% | Direct alignment with the question asked |
| **Technical Accuracy** | 30% | Correctness of concepts, terminology, and reasoning |
| **Clarity** | 20% | Organization, readability, and logical flow |
| **Completeness** | 15% | Coverage of key points, examples, and trade-offs |
| **Communication** | 10% | Conciseness, tone, and professional articulation |

---

## 4. Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, JavaScript / JSX, Tailwind CSS v4 (`oklch` design tokens), Lucide React, Recharts, TanStack Query, Sonner
- **Backend**: Next.js Route Handlers (`src/app/api/**`), Zod request/output validation
- **Database & ORM**: Neon Serverless PostgreSQL + Prisma 6 (`@prisma/client`)
- **Authentication**: `bcryptjs` (12 salt rounds) + `jose` HS256 signed HTTP-only cookies + Edge middleware (`src/middleware.js`)
- **AI**: Groq Chat Completions API / Google Gemini REST API
- **Testing & Quality**: Vitest, Testing Library, ESLint, Prettier

---

## 5. Security Architecture

- **Authentication & Sessions**: Passwords hashed with `bcryptjs`; sessions stored in HTTP-only `ip_session` cookies (`SameSite=Lax`, `Secure` in production) signed with `AUTH_SECRET`.
- **Privilege Escalation Prevention**: Public registration (`POST /api/auth/register`) is locked to `USER`. `ADMIN` accounts are created via server bootstrap (`prisma/seed.js`), and `WORKER` accounts are created only by authenticated `ADMIN` users.
- **Server-Side Authorization & Ownership**: Every API route enforces `requireAuth()` / role checks and verifies record ownership (`session.userId === user.id` or assigned `workerId === user.id`).
- **Abuse & Payload Guards**: Sliding-window rate limiting on auth, contact, and AI endpoints (`src/lib/rateLimit.js`), JSON payload size limits (`readJsonBody`), Zod input/output schemas (`src/lib/schemas.js`), SHA-256 hashed password reset tokens, and HTTP security headers in `next.config.mjs`.

---

## 6. Project Structure

```text
├── prisma/
│   ├── schema.prisma          # Normalized 16-model PostgreSQL schema
│   └── seed.js                # Idempotent roles, curated questions, settings & admin bootstrap
├── docs/
│   ├── API.md                 # Complete REST API endpoint reference
│   └── DATABASE.md            # Entity relationships & cascade rules
├── src/
│   ├── app/
│   │   ├── api/               # Route Handlers (auth, profile, jobs, questions, ai, interviews, analytics, admin, worker)
│   │   ├── dashboard/         # Student workspace routes
│   │   ├── worker/            # Reviewer workspace routes
│   │   ├── admin/             # Administrator workspace routes
│   │   ├── login/             # 3-role login page + password reset request
│   │   ├── register/          # 3-role sign-up selector (Student registration + role guidance)
│   │   └── (public routes)    # /, /features, /about, /contact, /reset-password, /unauthorized
│   ├── components/            # Shared UI, charts, forms, layout, and shadcn/ui primitives
│   ├── config/                # Role navigation & path permissions (src/config/navigation.js)
│   ├── context/               # AuthContext & ThemeContext
│   ├── hooks/                 # useForm, useServiceQuery, use-mobile
│   ├── layouts/               # PublicLayout, AuthLayout, DashboardLayout
│   ├── lib/                   # Server-only env, prisma, auth, rateLimit, ai/gemini, storage adapter
│   ├── services/              # Frontend API service layer (apiClient, auth, user, interview, question, analytics, admin, worker)
│   ├── test/                  # Vitest automated tests
│   └── middleware.js          # Edge route guard for /dashboard, /worker, /admin
├── .env.example               # Safe environment variable template
├── next.config.mjs            # Next.js configuration & security headers
└── package.json
```

---

## 7. Quick Start (Local Setup)

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Create your environment file from the template
cp .env.example .env

# 3. Generate Prisma Client & push schema to Neon
npm run db:generate
npx prisma db push

# 4. Seed job roles, curated questions, platform settings & admin user
npm run db:seed

# 5. Start the development server (or build & start production server for fastest speed)
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Tip for fastest local performance:** Next.js compiles routes on first visit in `dev` mode. Run `npm run build && npm run start` to serve precompiled pages and APIs immediately.

---

## 8. Environment Variables

See [`.env.example`](.env.example) for the complete template. Never commit `.env` or `.env.local`.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (`postgresql://...`). Pooler parameters are normalized automatically. |
| `AUTH_SECRET` | Yes | Random secret (`>= 16` chars, recommended 32+ hex/base64 chars) for signing session cookies. |
| `APP_URL` | Yes | Application base URL (`http://localhost:3000` locally, `https://your-app.vercel.app` in production). |
| `GROQ_API_KEY` | Yes* | Server-side Groq API key (`gsk_...`). |
| `model` / `GROQ_MODEL` | No | Groq model ID (defaults to `openai/gpt-oss-20b`). |
| `GEMINI_API_KEY` | Yes* | Alternative server-side Google Gemini API key (*used when `GROQ_API_KEY` is omitted). |
| `GEMINI_MODEL` | No | Gemini model ID (defaults to `gemini-2.5-flash`). |
| `ALLOW_AI_FALLBACK` | No | Set `"true"` only if you want fallback bank questions when AI is unreachable (default `"false"`). |
| `ADMIN_BOOTSTRAP_NAME` | For seed | Display name of the initial admin account. |
| `ADMIN_BOOTSTRAP_EMAIL` | For seed | Email of the initial admin account created by `npm run db:seed`. |
| `ADMIN_BOOTSTRAP_PASSWORD` | For seed | Initial admin password (`>= 8` chars). |
| `BLOB_READ_WRITE_TOKEN` | Optional | Vercel Blob token for persistent profile avatar uploads. |
| `CLOUDINARY_*` | Optional | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` as an alternative avatar storage adapter. |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional | Enables real password-reset email delivery in production. |

---

## 9. Neon Database & Admin Bootstrap

1. Create a database in the [Neon Console](https://console.neon.tech) and set `DATABASE_URL` in `.env`.
2. Sync the schema:
   ```bash
   npx prisma db push
   ```
   *(Or use `npm run db:migrate` / `npm run db:deploy` if maintaining Prisma migration history files.)*
3. Set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` in `.env`, then run:
   ```bash
   npm run db:seed
   ```
4. Sign in at `/login` → select **Admin** → enter your bootstrapped admin email & password. From **Admin → Manage Workers**, you can create Reviewer accounts.

---

## 10. Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js dev server with Turbopack (`next dev --turbopack`) |
| `npm run build` | Generate Prisma Client and build production bundle (`prisma generate && next build`) |
| `npm run start` | Start optimized Next.js production server |
| `npm run lint` | Run ESLint across the codebase |
| `npm test` | Run Vitest unit & validation test suite |
| `npm run db:generate` | Generate `@prisma/client` |
| `npm run db:migrate` | Run `prisma migrate dev` |
| `npm run db:deploy` | Run `prisma migrate deploy` |
| `npm run db:seed` | Run `prisma/seed.js` (roles, questions, settings, admin bootstrap) |
| `npm run db:studio` | Open Prisma Studio database browser |

---

## 11. Testing & Verification

- **Unit & Integration Logic (`npm test`)**: Covers role-access rules (`src/test/access.test.js`) and server-side AI score weighting, blank-answer handling, Zod validation schemas, and rate limiting (`src/test/backend.test.js`).
- **Linting (`npm run lint`)**: Enforces clean JS/JSX/TS hooks and unused-variable checks.

---

## 12. Deploying to Vercel

1. Push the repository to **GitHub** (confirm `.env` and `.env.local` are excluded by `.gitignore`).
2. Import the repository in **Vercel → Add New Project**.
3. Configure **Environment Variables** in Vercel Project Settings (`DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `GROQ_API_KEY`, `model` — plus optional `GEMINI_API_KEY`, `BLOB_READ_WRITE_TOKEN` / `CLOUDINARY_*`, `RESEND_API_KEY`).
4. Set the Build Command to `npm run build` (ensure your Neon schema is pushed/migrated and seeded).
5. Deploy and verify `/`, `/login`, `/register`, `/api/auth/session`, and AI interview flows on your Vercel domain.

---

## 13. Documentation & Known Limitations

- **API Reference**: [`docs/API.md`](docs/API.md)
- **Database Relationships**: [`docs/DATABASE.md`](docs/DATABASE.md)
- **Project Migration Audit**: [`PROJECT_AUDIT.md`](PROJECT_AUDIT.md)
- **Known Limitations**:
  - **Rate Limiting**: In-memory per server instance (`src/lib/rateLimit.js`); swap to Redis/Upstash for multi-region horizontal scaling.
  - **Email Delivery**: Without `RESEND_API_KEY`, forgot-password returns a dev-only reset link locally and HTTP `501` in production rather than faking email delivery.
  - **Avatar File Uploads**: Serverless filesystems are ephemeral; configure `BLOB_READ_WRITE_TOKEN` or `CLOUDINARY_*` for persistent avatar uploads in production.
