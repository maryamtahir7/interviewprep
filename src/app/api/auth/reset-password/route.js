import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { readJsonBody, resetPasswordSchema } from "@/lib/schemas";

export async function POST(request) {
  const rate = checkRateLimit(request, { bucket: "auth-reset", limit: 10, windowMs: 15 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = resetPasswordSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid reset request." },
      { status: 400 },
    );
  }

  const { token, password } = validation.data;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  try {
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json(
        { message: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ ok: true, message: "Your password has been reset. You can now sign in." });
  } catch (err) {
    console.error("Reset password error:", err.message);
    return NextResponse.json({ message: "Unable to reset your password right now." }, { status: 500 });
  }
}
