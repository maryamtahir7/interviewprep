import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, hashPassword, serializeUser, signSessionToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { readJsonBody, registerSchema } from "@/lib/schemas";

export async function POST(request) {
  const rate = checkRateLimit(request, { bucket: "auth-register", limit: 10, windowMs: 15 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  if (parsedBody.data?.role && String(parsedBody.data.role).toLowerCase() !== "user") {
    return NextResponse.json(
      { message: "Public registration is only available for Student accounts." },
      { status: 403 },
    );
  }

  const validation = registerSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    return NextResponse.json(
      { message: firstIssue?.message || "Invalid registration details.", issues: validation.error.flatten() },
      { status: 400 },
    );
  }

  const { fullName, email, password, educationLevel, fieldOfStudy, targetRole } = validation.data;

  try {
    const settings = await prisma.platformSetting.findUnique({ where: { key: "default" } });
    if (settings && settings.registrations === false) {
      return NextResponse.json(
        { message: "New student registrations are currently paused by the administrator." },
        { status: 403 },
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);

    // Public registration is strictly locked to USER role.
    const created = await prisma.user.create({
      data: {
        name: fullName,
        email,
        passwordHash,
        role: "USER",
        status: "ACTIVE",
        profile: {
          create: {
            education: educationLevel,
            fieldOfStudy,
            targetJobRole: targetRole,
            experienceLevel: "Beginner",
            skills: [],
          },
        },
        preference: { create: {} },
        notifications: {
          create: {
            title: "Welcome to InterviewPrep AI",
            message: `Your account is ready. Start your first mock interview for ${targetRole}.`,
          },
        },
      },
      include: { profile: true },
    });

    const token = await signSessionToken(created, { remember: true });
    const response = NextResponse.json(serializeUser(created), { status: 201 });
    attachSessionCookie(response, token, { remember: true });
    return response;
  } catch (err) {
    console.error("Register error:", err.message);
    return NextResponse.json({ message: "Unable to create your account right now." }, { status: 500 });
  }
}
