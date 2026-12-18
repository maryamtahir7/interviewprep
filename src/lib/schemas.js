import { z } from "zod";

export const INTERVIEW_TYPES = ["Technical", "HR", "Behavioral", "General"];
export const DIFFICULTIES = ["Easy", "Medium", "Hard"];
export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];
export const QUESTION_COUNTS = [5, 10, 15, 20];
export const ROLE_CATEGORIES = ["Engineering", "Data & AI", "Business", "Design"];

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
    email: z.string().trim().email("Enter a valid email address.").max(180).toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter.")
      .regex(/\d/, "Password must include a number."),
    confirmPassword: z.string(),
    educationLevel: z.string().trim().min(1, "Education level is required.").max(100),
    fieldOfStudy: z.string().trim().min(1, "Field of study is required.").max(100),
    targetRole: z.string().trim().min(1, "Target job role is required.").max(120),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180).toLowerCase(),
  password: z.string().min(1, "Password is required.").max(128),
  role: z.enum(["user", "worker", "admin"]).optional(),
  remember: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180).toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Invalid reset token.").max(256),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter.")
      .regex(/\d/, "Password must include a number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(180).toLowerCase().optional(),
  education: z.string().trim().max(120).optional(),
  university: z.string().trim().max(180).optional(),
  fieldOfStudy: z.string().trim().max(120).optional(),
  experienceLevel: z.string().trim().max(60).optional(),
  targetRole: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  bio: z.string().trim().max(1000).optional(),
  specialty: z.string().trim().max(120).optional(),
  avatarUrl: z
    .string()
    .trim()
    .url("Avatar URL must be a valid URL.")
    .refine((url) => url.startsWith("https://"), "Avatar URL must use HTTPS.")
    .nullable()
    .optional(),
});

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Current password is required.").max(128),
    next: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Password must include a letter.")
      .regex(/\d/, "Password must include a number."),
    confirm: z.string(),
  })
  .refine((data) => data.next === data.confirm, {
    message: "Passwords do not match.",
    path: ["confirm"],
  });

export const preferencesSchema = z.object({
  emailSummary: z.boolean().optional(),
  practiceReminders: z.boolean().optional(),
  reviewerFeedback: z.boolean().optional(),
  productUpdates: z.boolean().optional(),
});

export const createInterviewSchema = z.object({
  type: z.enum(["Technical", "HR", "Behavioral", "General"]),
  field: z.string().trim().min(1).max(100),
  jobRole: z.string().trim().min(1).max(120),
  experienceLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  count: z.coerce
    .number()
    .int()
    .refine((n) => QUESTION_COUNTS.includes(n), "Number of questions must be 5, 10, 15, or 20."),
});

export const submitAnswerSchema = z.object({
  answer: z.string().trim().min(5, "Answer must be at least 5 characters.").max(10000),
  questionOrder: z.coerce.number().int().min(0).max(50).optional(),
});

export const generateQuestionsSchema = z.object({
  topic: z.string().trim().min(1).max(100),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  jobRole: z.string().trim().min(1).max(120),
  count: z.coerce
    .number()
    .int()
    .refine((n) => QUESTION_COUNTS.includes(n), "Count must be 5, 10, 15, or 20."),
});

export const saveQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        text: z.string().trim().min(5).max(1000),
        topic: z.string().trim().max(100).optional(),
        difficulty: z.string().trim().max(40).optional(),
        jobRole: z.string().trim().max(120).optional(),
      }),
    )
    .min(1)
    .max(25),
});

export const jobRoleSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional().default(""),
});

export const questionSchema = z.object({
  text: z.string().trim().min(5).max(1000),
  category: z.enum(["Technical", "HR", "Behavioral", "General"]),
  jobRole: z.string().trim().min(1).max(120),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  questionType: z.string().trim().max(80).optional(),
  status: z.enum(["APPROVED", "PENDING", "FLAGGED", "REJECTED"]).optional(),
  flagged: z.boolean().optional(),
  flagReason: z.string().trim().max(300).nullable().optional(),
});

export const createWorkerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180).toLowerCase(),
  specialty: z.string().trim().min(2).max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128)
    .regex(/[A-Za-z]/, "Password must include a letter.")
    .regex(/\d/, "Password must include a number.")
    .optional(),
});

export const workerReviewSchema = z.object({
  answerId: z.string().trim().min(1).optional(),
  assignmentId: z.string().trim().min(1).optional(),
  feedback: z.string().trim().min(10, "Feedback must be at least 10 characters.").max(4000),
  score: z.coerce.number().min(0).max(100),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(4000),
});

export async function readJsonBody(request, maxBytes = 65_536) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > maxBytes) {
    return { error: "Request payload is too large.", status: 413 };
  }
  try {
    const raw = await request.text();
    if (raw.length > maxBytes) {
      return { error: "Request payload is too large.", status: 413 };
    }
    const data = raw ? JSON.parse(raw) : {};
    return { data };
  } catch {
    return { error: "Invalid JSON request body.", status: 400 };
  }
}
