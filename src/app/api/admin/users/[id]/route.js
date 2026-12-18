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

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(180).toLowerCase().optional(),
  field: z.string().trim().max(120).optional(),
  targetRole: z.string().trim().max(120).optional(),
  status: z.enum(["Active", "Inactive", "Suspended", "ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
});

async function handleUpdate(request, context) {
  const { user: adminUser, error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  if (id === adminUser.id) {
    return NextResponse.json({ message: "Use your profile or settings page to edit your own admin account." }, { status: 400 });
  }

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = updateUserSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid user update." },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { id }, include: { profile: true } });
  if (!existing) {
    return NextResponse.json({ message: "User not found." }, { status: 404 });
  }

  const { name, email, field, targetRole, status } = validation.data;
  if (email && email !== existing.email) {
    const conflict = await prisma.user.findUnique({ where: { email } });
    if (conflict) {
      return NextResponse.json({ message: "Email is already in use by another account." }, { status: 409 });
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(email !== undefined ? { email } : {}),
      ...(status !== undefined ? { status: STATUS_MAP[status] } : {}),
      ...((field !== undefined || targetRole !== undefined)
        ? {
            profile: {
              upsert: {
                create: {
                  fieldOfStudy: field || "",
                  targetJobRole: targetRole || "",
                },
                update: {
                  ...(field !== undefined ? { fieldOfStudy: field } : {}),
                  ...(targetRole !== undefined ? { targetJobRole: targetRole } : {}),
                },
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
    field: updated.profile?.fieldOfStudy || "",
    targetRole: updated.profile?.targetJobRole || "",
    status: updated.status === "ACTIVE" ? "Active" : updated.status === "SUSPENDED" ? "Suspended" : "Inactive",
  });
}

export async function PUT(request, context) {
  return handleUpdate(request, context);
}

export async function PATCH(request, context) {
  return handleUpdate(request, context);
}

export async function DELETE(_request, context) {
  const { user: adminUser, error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  if (id === adminUser.id) {
    return NextResponse.json({ message: "You cannot delete your own administrator account." }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ message: "User not found." }, { status: 404 });
  }

  await prisma.user.delete({ where: { id } });
  invalidateUserCache(id);
  return NextResponse.json({ ok: true });
}
