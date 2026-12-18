import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache, requireAuth } from "@/lib/auth";
import { readJsonBody } from "@/lib/schemas";

const STATUS_MAP = {
  Active: "ACTIVE",
  ACTIVE: "ACTIVE",
  Inactive: "INACTIVE",
  INACTIVE: "INACTIVE",
  Suspended: "SUSPENDED",
  SUSPENDED: "SUSPENDED",
};

const updateWorkerSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(180).toLowerCase().optional(),
  specialty: z.string().trim().min(2).max(120).optional(),
  status: z.enum(["Active", "Inactive", "Suspended", "ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
});

async function handleUpdate(request, context) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = updateWorkerSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid worker update." },
      { status: 400 },
    );
  }

  const worker = await prisma.user.findUnique({ where: { id }, include: { profile: true } });
  if (!worker || worker.role !== "WORKER") {
    return NextResponse.json({ message: "Worker not found." }, { status: 404 });
  }

  const { name, email, specialty, status } = validation.data;
  if (email && email !== worker.email) {
    const conflict = await prisma.user.findUnique({ where: { email } });
    if (conflict) {
      return NextResponse.json({ message: "Email is already in use." }, { status: 409 });
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(email !== undefined ? { email } : {}),
      ...(status !== undefined ? { status: STATUS_MAP[status] } : {}),
      ...(specialty !== undefined
        ? {
            profile: {
              upsert: {
                create: { specialty },
                update: { specialty },
              },
            },
          }
        : {}),
    },
    include: { profile: true },
  });

  invalidateUserCache(id);
  return NextResponse.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    specialty: updated.profile?.specialty || "",
    status: updated.status === "ACTIVE" ? "Active" : updated.status === "SUSPENDED" ? "Suspended" : "Inactive",
  });
}

export async function PUT(request, context) {
  return handleUpdate(request, context);
}

export async function PATCH(request, context) {
  return handleUpdate(request, context);
}
