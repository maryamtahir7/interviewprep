# Project Audit & Full-Stack Migration Plan — InterviewPrep AI

## 1. Existing Frontend Inventory (TanStack Start / Vite)

### Stack & Tooling
- **Framework**: TanStack Start (`@tanstack/react-start`), TanStack Router (`@tanstack/react-router`), TanStack Query (`@tanstack/react-query`)
- **Build/Test**: Vite 8, Vitest 4, ESLint, Prettier, TypeScript config with JS/JSX app code (`src/**/*.jsx`, `src/**/*.js`) and shadcn/ui primitives (`src/components/ui/*.tsx`)
- **Styling**: Tailwind CSS v4 (`src/styles.css`) using `oklch` design tokens (`--forest`, `--terracotta`, `--peach`, `--sage`, `--deep-sage`, `--coral`, `--cream`) and Google Fonts (`DM Sans` + `Fraunces`)
- **Charts & Icons**: Recharts 2 (`TrendLineChart`, `TrendAreaChart`, `GroupedBarChart`, `CategoryBarChart`, `SkillRadarChart`), Lucide React

### Existing Routes & Pages
| Area | Route | Component / Purpose | Current Gaps / Mocked Behaviour |
|---|---|---|---|
| Public | `/` | Landing page (`LandingPage.jsx`) with hero, `InterviewPreview`, features, steps, benefits, testimonials, FAQ | Demo stats & testimonials (to remain clearly labelled as illustrative) |
| Public | `/features` | Detailed 6-feature grid + CTA | Static marketing content |
| Public | `/about` | Mission, vision, problem statement, AI overview | Static marketing content |
| Public | `/contact` | Contact form + placeholder info | `userService.sendContactMessage` mocks success without persistence |
| Auth | `/login` | Demo role picker (`user`, `worker`, `admin`), email/password form, forgot-password modal | Uses `sessionStorage` demo session; accepts any password; forgot-password shows demo toast |
| Auth | `/register` | Full name, email, password, confirm password, education, field of study, target role | Writes to `mockStore` in-memory + `sessionStorage` |
| User | `/dashboard` | Overview stats, performance trend line chart, skill improvement bars, recent sessions, quick actions | Reads `mockAnalytics.js` & `mockStore` |
| User | `/dashboard/profile` | View/edit user profile, skills tags, bio | Edits `mockStore`; no avatar upload adapter |
| User | `/dashboard/prepare` | Configure type, field, role, experience level, difficulty, question count | Picks static questions from `mockQuestions.js` |
| User | `/dashboard/questions` | Generate standalone study questions by topic/difficulty/role; copy & save list | Uses `pickQuestions`; saved questions live in memory only |
| User | `/dashboard/interview` | Lobby listing in-progress mock interviews | Reads `mockStore.interviews` |
| User | `/dashboard/interview/[id]` | One-question-at-a-time room, progress bar, question navigator, timer, word count, submit answer, finish modal | Answers stored in memory only; lost on reload if not persisted; fake formula score on finish |
| User | `/dashboard/results/[id]` | Overall `ScoreRing`, 5-criteria breakdown, strengths, weaknesses, suggestions, per-question scores/answers, improved sample answer, retake | Uses `sampleEvaluation` + random offsets instead of real AI evaluation |
| User | `/dashboard/history` | Searchable, filterable, paginated table of user's interviews | Reads `mockStore.interviews` |
| User | `/dashboard/analytics` | 4 stat cards + 4 Recharts charts (TrendLine, GroupedBar, SkillRadar, CategoryBar) | Reads static `userAnalytics` |
| User | `/dashboard/settings` | Account details form, `PasswordCard`, notification `ToggleList`, `ThemeCard` | Password & preferences do not persist |
| Admin | `/admin` | 4 stat cards, `TrendAreaChart`, recent registrations, recent sessions | Reads static `adminAnalytics` & `mockStore` |
| Admin | `/admin/users` | Search/filter users, view modal, edit modal, activate/deactivate, delete dialog | In-memory `mockStore` only; no suspend status |
| Admin | `/admin/workers` | Add worker modal, edit modal, activate/deactivate, assign review task modal | In-memory `mockStore` only; no real password/account creation or session assignment |
| Admin | `/admin/roles` | Job roles grouped by category, add/edit/delete role modals | In-memory `mockStore.jobRoles` |
| Admin | `/admin/questions` | Flagged AI question review queue (keep/edit/remove) + filterable Question Bank CRUD | In-memory `mockStore.questionBank` |
| Admin | `/admin/sessions` | Filterable table of all platform sessions + details modal | In-memory `mockStore.platformSessions`; cannot assign to worker from sessions page |
| Admin | `/admin/reports` | Platform stats + 3 Recharts charts + top job roles table | Static `adminAnalytics` |
| Admin | `/admin/settings` | Platform settings form + toggles + password + theme | Not persisted |
| Worker | `/worker` | Reviewer stats, weekly `GroupedBarChart`, recent activity, next-up sessions | Reads `mockStore` + `workerAnalytics` |
| Worker | `/worker/sessions` | Assigned sessions table with status filter | Reads `mockStore.workerSessions` |
| Worker | `/worker/questions` | Assigned question sets; flag poor questions & suggest improvements | Reads `mockStore.workerQuestionSets` |
| Worker | `/worker/evaluations` | Side list + review panel showing question, user answer, AI evaluation, manual feedback & score form | Reads `mockStore.workerEvaluations` |
| Worker | `/worker/history` | Completed reviews table comparing AI score vs worker score | Reads `mockStore.workerReviewHistory` |
| Worker | `/worker/profile` | Reviewer profile view/edit + theme | Reads `mockStore` |

### Shared Components & Services to Preserve and Migrate
- **Layouts**: `PublicLayout`, `AuthLayout`, `DashboardLayout` (Sidebar + Header)
- **Common UI**: `Buttons` (`PrimaryButton`, `SecondaryButton`, `IconButton`), `Card`, `StatCard`, `DataTable`, `Modal`, `ConfirmationDialog`, `FilterDropdown`, `SearchBar`, `StatusBadge`, `ScoreText`, `ScoreBar`, `PageHeader`, `Avatar`, `PersonCell`, `Logo`, `AsyncView`, `States`
- **Charts**: `ChartCard`, `TrendLineChart`, `TrendAreaChart`, `GroupedBarChart`, `CategoryBarChart`, `SkillRadarChart`
- **Forms**: `Field`, `FormInput`, `PasswordInput`, `FormSelect`, `FormTextarea`, `OptionGroup`
- **Services**: `apiClient.js`, `authService.js`, `userService.js`, `interviewService.js`, `questionService.js`, `analyticsService.js`, `adminService.js`, `workerService.js`

---

## 2. Target Architecture (Next.js App Router + Neon + Prisma + Gemini)

1. **Next.js App Router (`src/app/`)**:
   - Replace TanStack Router/Start files with Next.js App Router (`layout.jsx`, `page.jsx`, `not-found.jsx`, `error.jsx`, route groups/segments matching every existing URL).
   - Replace `@tanstack/react-router` (`Link`, `useNavigate`, `useRouterState`, `useParams`, `useSearchParams`) with `next/link` and `next/navigation` (`useRouter`, `usePathname`, `useParams`, `useSearchParams`).
   - Add `"use client"` directives to interactive components, contexts, hooks, and page views while keeping server-side metadata exports and middleware protection.
2. **Database (Neon PostgreSQL + Prisma 6)**:
   - Normalized relational schema covering all 11 core models (`User`, `UserProfile`, `JobRole`, `Question`, `InterviewSession`, `SessionQuestion`, `Answer`, `Feedback`, `WorkerAssignment`, `WorkerReview`, `Notification`) plus `SavedQuestion`, `PasswordResetToken`, `UserPreference`, `PlatformSetting`, and `ContactMessage`.
   - Pooled `DATABASE_URL` and direct `DIRECT_URL` configuration, safe Prisma singleton (`src/lib/prisma.js`), and idempotent seed script (`prisma/seed.js`) with secure admin bootstrap (`ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD`).
3. **Authentication & Security**:
   - `bcryptjs` password hashing, signed HTTP-only cookie (`ip_session`) via `jose` HS256 (`AUTH_SECRET`), `src/middleware.js` route protection, and server-side `requireAuth` / `requireRole` / ownership checks on every API route.
   - Token-based password reset (`/forgot-password`, `/reset-password`) using SHA-256 hashed tokens in `PasswordResetToken`.
   - Sliding-window rate limiting on auth and AI endpoints, Zod schema validation, mass-assignment prevention, and HTTP security headers in `next.config.mjs`.
4. **Gemini AI Integration (`src/lib/ai/gemini.js`)**:
   - Server-only Gemini REST integration using `GEMINI_API_KEY` and `GEMINI_MODEL` (default `gemini-2.5-flash`).
   - Structured JSON generation and Zod validation for both question generation and 5-dimension weighted answer evaluation (`25%` Relevance, `30%` Technical Accuracy, `20%` Clarity, `15%` Completeness, `10%` Communication).
   - Strict answer preservation and explicit retry endpoints if AI evaluation fails.
5. **Real Service Integration**:
   - Update `src/services/*` to call Next.js `/api/*` endpoints directly without mock fallbacks in production flows, handling loading, error, unauthorized, and empty states cleanly.
