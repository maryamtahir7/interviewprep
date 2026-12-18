import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache, requireAuth, serializeUser } from "@/lib/auth";
import { profileUpdateSchema, readJsonBody } from "@/lib/schemas";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;
  return NextResponse.json(serializeUser(user));
}

async function handleUpdate(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = profileUpdateSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 },
    );
  }

  const data = validation.data;

  try {
    if (data.email && data.email !== user.email) {
      const conflict = await prisma.user.findUnique({ where: { email: data.email } });
      if (conflict) {
        return NextResponse.json({ message: "That email address is already in use." }, { status: 409 });
      }
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
        profile: {
          upsert: {
            create: {
              education: data.education ?? "",
              university: data.university ?? "",
              fieldOfStudy: data.fieldOfStudy ?? "",
              experienceLevel: data.experienceLevel ?? "Beginner",
              targetJobRole: data.targetRole ?? "",
              skills: data.skills ?? [],
              bio: data.bio ?? "",
              specialty: data.specialty ?? "",
            },
            update: {
              ...(data.education !== undefined ? { education: data.education } : {}),
              ...(data.university !== undefined ? { university: data.university } : {}),
              ...(data.fieldOfStudy !== undefined ? { fieldOfStudy: data.fieldOfStudy } : {}),
              ...(data.experienceLevel !== undefined ? { experienceLevel: data.experienceLevel } : {}),
              ...(data.targetRole !== undefined ? { targetJobRole: data.targetRole } : {}),
              ...(data.skills !== undefined ? { skills: data.skills } : {}),
              ...(data.bio !== undefined ? { bio: data.bio } : {}),
              ...(data.specialty !== undefined ? { specialty: data.specialty } : {}),
            },
          },
        },
      },
      include: { profile: true },
    });

    invalidateUserCache(user.id);
    return NextResponse.json(serializeUser(updated));
  } catch (err) {
    console.error("Profile update error:", err.message);
    return NextResponse.json({ message: "Unable to update your profile right now." }, { status: 500 });
  }
}

export async function PUT(request) {
  return handleUpdate(request);
}

export async function PATCH(request) {
  return handleUpdate(request);
}
