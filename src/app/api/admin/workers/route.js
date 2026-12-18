import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth } from "@/lib/auth";
import { createWorkerSchema, readJsonBody } from "@/lib/schemas";

const STATUS_TO_UI = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
};

export async function GET() {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const workers = await prisma.user.findMany({
    where: { role: "WORKER" },
    include: {
      profile: true,
      workerAssignments: {
        orderBy: { assignedAt: "desc" },
        include: {
          session: { include: { jobRole: true, user: { select: { name: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    workers.map((w) => {
      const openAssignments = w.workerAssignments.filter((a) => a.status !== "COMPLETED");
      const completedCount = w.workerAssignments.filter((a) => a.status === "COMPLETED").length;
      const latestOpen = openAssignments[0];
      const currentTask = latestOpen
        ? latestOpen.taskTitle ||
          (latestOpen.session ? `${latestOpen.session.user.name} · ${latestOpen.session.jobRole.title}` : "")
        : "";

      return {
        id: w.id,
        name: w.name,
        email: w.email,
        specialty: w.profile?.specialty || "General",
        status: STATUS_TO_UI[w.status] || "Active",
        assigned: openAssignments.length,
        completed: completedCount,
        joined: w.createdAt.toISOString().slice(0, 10),
        currentTask,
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

  const validation = createWorkerSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid worker details." },
      { status: 400 },
    );
  }

  const { name, email, specialty, password } = validation.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
  }

  const rawPassword = password || `Wk${crypto.randomBytes(6).toString("base64url")}9`;
  const passwordHash = await hashPassword(rawPassword);

  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "WORKER",
      status: "ACTIVE",
      profile: {
        create: {
          specialty,
          experienceLevel: "Senior reviewer",
          skills: [specialty],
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
      specialty: created.profile?.specialty || specialty,
      status: "Active",
      assigned: 0,
      completed: 0,
      joined: created.createdAt.toISOString().slice(0, 10),
      currentTask: "",
      ...(password ? {} : { temporaryPassword: rawPassword }),
    },
    { status: 201 },
  );
}
