import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";
import { contactSchema, readJsonBody } from "@/lib/schemas";

export async function POST(request) {
  const rate = checkRateLimit(request, { bucket: "contact", limit: 5, windowMs: 15 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = contactSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid contact submission." },
      { status: 400 },
    );
  }

  await prisma.contactMessage.create({ data: validation.data });
  return NextResponse.json({ ok: true }, { status: 201 });
}
