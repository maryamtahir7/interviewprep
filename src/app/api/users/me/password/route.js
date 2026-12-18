import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth, verifyPassword } from "@/lib/auth";
import { changePasswordSchema, readJsonBody } from "@/lib/schemas";

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = changePasswordSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid password input." },
      { status: 400 },
    );
  }

  const { current, next } = validation.data;
  const matches = await verifyPassword(current, user.passwordHash);
  if (!matches) {
    return NextResponse.json({ message: "Current password is incorrect." }, { status: 400 });
  }

  const passwordHash = await hashPassword(next);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
