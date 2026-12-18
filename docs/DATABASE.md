# Database Schema & Relationships — InterviewPrep AI

The application uses **Neon Serverless PostgreSQL** with **Prisma ORM** (`prisma/schema.prisma`).

## Core Entity Relationships

- `User (1) ─── (1) UserProfile` (`onDelete: Cascade`): stores education, university, field of study, experience level, target role, skills array, bio, and reviewer specialty.
- `User (1) ─── (1) UserPreference` (`onDelete: Cascade`): notification toggles.
- `User (1) ─── (N) InterviewSession` (`onDelete: Cascade`): each student owns their interview sessions.
- `JobRole (1) ─── (N) Question` (`onDelete: Restrict`) & `JobRole (1) ─── (N) InterviewSession` (`onDelete: Restrict`): prevents deleting job roles while sessions or questions reference them.
- `InterviewSession (1) ─── (N) SessionQuestion` (`onDelete: Cascade`): stores an immutable snapshot of `questionText` and `questionOrder` (with unique `(sessionId, questionOrder)`) so historical sessions never break if a question bank entry is edited or deleted (`questionId` is nullable `onDelete: SetNull`).
- `SessionQuestion (1) ─── (1) Answer` (`onDelete: Cascade`): stores candidate `answerText`, the five evaluation dimension scores (`relevanceScore`, `technicalAccuracyScore`, `clarityScore`, `completenessScore`, `communicationScore`), server-computed weighted `totalScore`, and `evaluationStatus` (`PENDING` | `COMPLETED` | `FAILED`).
- `Answer (1) ─── (1) Feedback` (`onDelete: Cascade`): stores structured AI `strengths`, `weaknesses`, `suggestions`, and `improvedAnswer`.
- `WorkerAssignment`: links a `WORKER` (`workerId`, `onDelete: Cascade`) to an `InterviewSession` (`sessionId`, optional, `onDelete: Cascade`) and tracks `assignedBy` (`ADMIN`, `onDelete: SetNull`) and `status`.
- `WorkerReview`: links a `WorkerAssignment` and an `Answer` (`@@unique([assignmentId, answerId])`) with human `feedback` and `score`.
- `Notification`, `SavedQuestion`, and `PasswordResetToken` each belong to `User` (`onDelete: Cascade`).
- `PlatformSetting` and `ContactMessage` store global configuration and contact inquiries.
