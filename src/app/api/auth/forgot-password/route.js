import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rateLimit";
import { forgotPasswordSchema, readJsonBody } from "@/lib/schemas";

export async function POST(request) {
  const rate = checkRateLimit(request, { bucket: "auth-forgot", limit: 5, windowMs: 15 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = forgotPasswordSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Enter a valid email address." },
      { status: 400 },
    );
  }

  const { email } = validation.data;
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    let devResetUrl;

    if (user && user.status === "ACTIVE") {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 30 * 60_000);

      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt },
      });

      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      if (process.env.RESEND_API_KEY) {
        const emailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || "InterviewPrep AI <onboarding@resend.dev>",
            to: [user.email],
            subject: "Reset your InterviewPrep AI password",
            html: `<p>Hi ${user.name},</p><p>Click the link below to reset your password (expires in 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
          }),
        });
        if (!emailRes.ok) {
          console.error("Failed to send password reset email via Resend.");
          return NextResponse.json(
            { message: "Email delivery failed. Please contact the administrator." },
            { status: 502 },
          );
        }
        return NextResponse.json({
          ok: true,
          deliveryMode: "email",
          message: "If an account exists for that email, a password reset link has been sent.",
        });
      }

      if (process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
        console.info(`[DEV ONLY] Password reset link for ${email}: ${resetUrl}`);
      } else {
        return NextResponse.json(
          {
            ok: false,
            deliveryMode: "unconfigured",
            message:
              "Email delivery (RESEND_API_KEY) is not configured on this server. Ask an administrator to reset your password.",
          },
          { status: 501 },
        );
      }
    }

    return NextResponse.json({
      ok: true,
      deliveryMode: "development",
      message:
        "Development mode: email delivery is not configured. Use the generated reset link to test password recovery.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err.message);
    return NextResponse.json({ message: "Unable to process password reset right now." }, { status: 500 });
  }
}
