import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { jobRoleSchema, readJsonBody } from "@/lib/schemas";

const globalForJobsCache = globalThis;
const JOBS_CACHE_TTL_MS = 60_000;

export function invalidateJobsCache() {
  globalForJobsCache.__ipJobsCache = null;
}

export async function GET() {
  try {
    const cached = globalForJobsCache.__ipJobsCache;
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(cached.data, {
        headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" },
      });
    }

    const roles = await prisma.jobRole.findMany({
      orderBy: [{ category: "asc" }, { title: "asc" }],
      include: {
        _count: { select: { questions: true, sessions: true } },
      },
    });

    const data = roles.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      description: r.description,
      questions: r._count.questions,
      sessions: r._count.sessions,
    }));

    globalForJobsCache.__ipJobsCache = { data, expiresAt: Date.now() + JOBS_CACHE_TTL_MS };

    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" },
    });
  } catch (err) {
    console.error("Get jobs error:", err.message);
    return NextResponse.json({ message: "Unable to load job roles." }, { status: 500 });
  }
}

export async function POST(request) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = jobRoleSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid job role details." },
      { status: 400 },
    );
  }

  try {
    const existing = await prisma.jobRole.findUnique({ where: { title: validation.data.title } });
    if (existing) {
      return NextResponse.json({ message: "A job role with this title already exists." }, { status: 409 });
    }

    const created = await prisma.jobRole.create({
      data: validation.data,
      include: { _count: { select: { questions: true } } },
    });

    invalidateJobsCache();
    return NextResponse.json(
      {
        id: created.id,
        title: created.title,
        category: created.category,
        description: created.description,
        questions: created._count.questions,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Create job role error:", err.message);
    return NextResponse.json({ message: "Unable to create job role." }, { status: 500 });
  }
}
