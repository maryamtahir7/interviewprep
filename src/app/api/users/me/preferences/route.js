import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { preferencesSchema, readJsonBody } from "@/lib/schemas";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const pref = await prisma.userPreference.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id },
  });

  return NextResponse.json({
    emailSummary: pref.emailSummary,
    practiceReminders: pref.practiceReminders,
    reviewerFeedback: pref.reviewerFeedback,
    productUpdates: pref.productUpdates,
  });
}

export async function PUT(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = preferencesSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json({ message: "Invalid notification preferences." }, { status: 400 });
  }

  const pref = await prisma.userPreference.upsert({
    where: { userId: user.id },
    update: validation.data,
    create: { userId: user.id, ...validation.data },
  });

  return NextResponse.json({
    emailSummary: pref.emailSummary,
    practiceReminders: pref.practiceReminders,
    reviewerFeedback: pref.reviewerFeedback,
    productUpdates: pref.productUpdates,
  });
}
