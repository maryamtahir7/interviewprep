import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

function loadLocalEnv() {
  for (const filename of [".env", ".env.local"]) {
    const fullPath = path.join(process.cwd(), filename);
    if (!fs.existsSync(fullPath)) continue;
    for (const line of fs.readFileSync(fullPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx <= 0) continue;
      const key = trimmed.slice(0, idx).trim();
      let val = trimmed.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (
        !process.env[key] ||
        (key === "DATABASE_URL" && !process.env[key].startsWith("postgresql://") && !process.env[key].startsWith("postgres://"))
      ) {
        process.env[key] = val;
      }
    }
  }
}

loadLocalEnv();

function normalizeDbUrl(raw) {
  if (!raw || (!raw.startsWith("postgresql://") && !raw.startsWith("postgres://"))) return raw;
  try {
    const parsed = new URL(raw);
    if (!parsed.searchParams.has("connect_timeout")) parsed.searchParams.set("connect_timeout", "30");
    if (!parsed.searchParams.has("pool_timeout")) parsed.searchParams.set("pool_timeout", "30");
    if (parsed.hostname.includes("-pooler") && !parsed.searchParams.has("pgbouncer")) {
      parsed.searchParams.set("pgbouncer", "true");
    }
    return parsed.toString();
  } catch {
    return raw;
  }
}

const prisma = new PrismaClient({
  datasources: { db: { url: normalizeDbUrl(process.env.DATABASE_URL) } },
});

const DEFAULT_ROLES = [
  { title: "Frontend Developer", category: "Engineering", description: "UI architecture, React, CSS, accessibility, and web performance." },
  { title: "Backend Developer", category: "Engineering", description: "APIs, databases, distributed systems, and security." },
  { title: "Full Stack Developer", category: "Engineering", description: "End-to-end web engineering across frontend, API, and data." },
  { title: "DevOps Engineer", category: "Engineering", description: "CI/CD pipelines, containers, cloud infrastructure, and observability." },
  { title: "QA Engineer", category: "Engineering", description: "Test planning, automation, regression, and edge-case coverage." },
  { title: "Data Analyst", category: "Data & AI", description: "SQL, dashboards, metrics storytelling, and business analysis." },
  { title: "Data Scientist", category: "Data & AI", description: "Statistics, experimentation, modeling, and feature engineering." },
  { title: "ML Engineer", category: "Data & AI", description: "Production ML pipelines, evaluation, and model serving." },
  { title: "Product Manager", category: "Business", description: "Prioritisation, roadmaps, user discovery, and trade-offs." },
  { title: "Business Analyst", category: "Business", description: "Requirements gathering, process modeling, and stakeholder alignment." },
  { title: "Marketing Associate", category: "Business", description: "Campaign strategy, positioning, and growth analytics." },
  { title: "UI/UX Designer", category: "Design", description: "User research, interaction flows, and accessible design systems." },
];

const CURATED_QUESTIONS = [
  { text: "Explain the difference between let, const and var in JavaScript.", category: "Technical", jobRole: "Frontend Developer", difficulty: "Easy" },
  { text: "How does the virtual DOM work, and why does React use it?", category: "Technical", jobRole: "Frontend Developer", difficulty: "Medium" },
  { text: "How would you make a slow web page load faster?", category: "Technical", jobRole: "Frontend Developer", difficulty: "Medium" },
  { text: "Describe how you would design a URL shortening service.", category: "Technical", jobRole: "Backend Developer", difficulty: "Hard" },
  { text: "Explain database indexing and its trade-offs.", category: "Technical", jobRole: "Backend Developer", difficulty: "Medium" },
  { text: "What is the difference between SQL and NoSQL databases? When would you pick each?", category: "Technical", jobRole: "Backend Developer", difficulty: "Easy" },
  { text: "How would you scale a web service from 1,000 to 1,000,000 users?", category: "Technical", jobRole: "Full Stack Developer", difficulty: "Hard" },
  { text: "Describe a project that failed. What did you learn?", category: "Behavioral", jobRole: "Full Stack Developer", difficulty: "Easy" },
  { text: "What is CI/CD and why does it matter in modern software delivery?", category: "Technical", jobRole: "DevOps Engineer", difficulty: "Easy" },
  { text: "How do you design a test plan for a multi-step checkout flow?", category: "Technical", jobRole: "QA Engineer", difficulty: "Medium" },
  { text: "Explain joins in SQL with a concrete example of each type.", category: "Technical", jobRole: "Data Analyst", difficulty: "Easy" },
  { text: "Explain the bias-variance trade-off in supervised learning.", category: "Technical", jobRole: "Data Scientist", difficulty: "Medium" },
  { text: "How would you evaluate a classification model on heavily imbalanced data?", category: "Technical", jobRole: "ML Engineer", difficulty: "Hard" },
  { text: "Tell me about a time you disagreed with a teammate. What did you do?", category: "Behavioral", jobRole: "Product Manager", difficulty: "Medium" },
  { text: "How would you prioritise features for a product with limited engineering time?", category: "General", jobRole: "Product Manager", difficulty: "Medium" },
  { text: "Why are you interested in this role and how does it fit your goals?", category: "HR", jobRole: "Business Analyst", difficulty: "Easy" },
  { text: "How do you balance speed and quality when delivering a design?", category: "General", jobRole: "UI/UX Designer", difficulty: "Medium" },
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Configure your Neon connection string before running seed.");
  }

  console.log("Seeding platform settings...");
  await prisma.platformSetting.upsert({
    where: { key: "default" },
    update: {},
    create: {
      key: "default",
      platformName: "InterviewPrep AI",
      supportEmail: "support@interviewprep.example",
      defaultCount: 10,
      registrations: true,
      humanReview: true,
      autoFlag: false,
    },
  });

  console.log("Seeding job roles...");
  const roleMap = new Map();
  for (const role of DEFAULT_ROLES) {
    const record = await prisma.jobRole.upsert({
      where: { title: role.title },
      update: { category: role.category, description: role.description },
      create: role,
    });
    roleMap.set(role.title, record.id);
  }

  console.log("Seeding curated question bank...");
  for (const q of CURATED_QUESTIONS) {
    const jobRoleId = roleMap.get(q.jobRole);
    if (!jobRoleId) continue;
    const exists = await prisma.question.findFirst({
      where: { questionText: q.text, jobRoleId },
    });
    if (!exists) {
      await prisma.question.create({
        data: {
          questionText: q.text,
          category: q.category,
          difficulty: q.difficulty,
          questionType: q.category,
          jobRoleId,
          source: "ADMIN",
          status: "APPROVED",
        },
      });
    }
  }

  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const adminName = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || "Platform Administrator";

  if (adminEmail && adminPassword) {
    if (adminPassword.length < 8) {
      throw new Error("ADMIN_BOOTSTRAP_PASSWORD must be at least 8 characters.");
    }
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await prisma.user.create({
        data: {
          name: adminName,
          email: adminEmail,
          passwordHash,
          role: "ADMIN",
          status: "ACTIVE",
          profile: {
            create: {
              bio: "Platform administrator managing users, reviewers, job roles, and the question bank.",
            },
          },
          preference: { create: {} },
        },
      });
      console.log(`Bootstrapped admin account for ${adminEmail}`);
    } else {
      console.log(`Admin account ${adminEmail} already exists — skipping.`);
    }
  } else {
    console.log(
      "Skipping admin bootstrap: set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD in .env to create the initial admin account.",
    );
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
