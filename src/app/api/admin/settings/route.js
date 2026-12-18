import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { QUESTION_COUNTS, readJsonBody } from "@/lib/schemas";

const settingsSchema = z.object({
  platformName: z.string().trim().min(2).max(120).optional(),
  supportEmail: z.string().trim().email().max(180).optional(),
  defaultCount: z.coerce
    .number()
    .int()
    .refine((n) => QUESTION_COUNTS.includes(n))
    .optional(),
  registrations: z.boolean().optional(),
  humanReview: z.boolean().optional(),
  autoFlag: z.boolean().optional(),
});

export async function GET() {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const settings = await prisma.platformSetting.upsert({
    where: { key: "default" },
    update: {},
    create: { key: "default" },
  });

  return NextResponse.json(settings);
}

export async function PUT(request) {
  const { error } = await requireAuth(["ADMIN"]);
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = settingsSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json({ message: "Invalid platform settings." }, { status: 400 });
  }

  const updated = await prisma.platformSetting.upsert({
    where: { key: "default" },
    update: validation.data,
    create: { key: "default", ...validation.data },
  });

  return NextResponse.json(updated);
}
