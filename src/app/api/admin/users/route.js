import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth } from "@/lib/auth";
import { readJsonBody } from "@/lib/schemas";

const STATUS_TO_UI = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
};

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180).toLowerCase(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Za-z]/)
    .regex(/\d/),
  field: z.string().trim().max(120).optional().default("Computer Science"),
  targetRole: z.string().trim().max(120).optional().default("Frontend Developer"),
});

export async function GET(request) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() || "";
  const statusParam = searchParams.get("status")?.toUpperCase() || "";
  const fieldParam = searchParams.get("field") || "";

  const users = await prisma.user.findMany({
    where: {
      role: "USER",
      ...(statusParam && ["ACTIVE", "INACTIVE", "SUSPENDED"].includes(statusParam) ? { status: statusParam } : {}),
      ...(fieldParam ? { profile: { fieldOfStudy: fieldParam } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { profile: { targetJobRole: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: {
      profile: true,
      sessions: {
        select: { status: true, overallScore: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    users.map((u) => {
      const completed = u.sessions.filter((s) => s.status === "COMPLETED" && s.overallScore != null);
      const avgScore = completed.length
        ? Math.round(completed.reduce((acc, s) => acc + s.overallScore, 0) / completed.length)
        : 0;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        field: u.profile?.fieldOfStudy || "—",
        targetRole: u.profile?.targetJobRole || "—",
        education: u.profile?.education || "",
        status: STATUS_TO_UI[u.status] || "Active",
        joined: u.createdAt.toISOString().slice(0, 10),
        interviews: u.sessions.length,
        avgScore,
      };
    }),
  );
}

export async function POST(request) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = createUserSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid user details." },
      { status: 400 },
    );
  }

  const { name, email, password, field, targetRole } = validation.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "USER",
      status: "ACTIVE",
      profile: {
        create: {
          fieldOfStudy: field,
          targetJobRole: targetRole,
        },
      },
      preference: { create: {} },
    },
    include: { profile: true },
  });

  return NextResponse.json(
    {
      id: created.id,
      name: created.name,
      email: created.email,
      field: created.profile?.fieldOfStudy || "",
      targetRole: created.profile?.targetJobRole || "",
      status: "Active",
      joined: created.createdAt.toISOString().slice(0, 10),
      interviews: 0,
      avgScore: 0,
    },
    { status: 201 },
  );
}
