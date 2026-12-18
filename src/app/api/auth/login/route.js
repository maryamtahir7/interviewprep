import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, serializeUser, signSessionToken, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";
import { loginSchema, readJsonBody } from "@/lib/schemas";

const UI_ROLE_TO_DB = {
  user: "USER",
  worker: "WORKER",
  admin: "ADMIN",
};

const DB_ROLE_LABEL = {
  USER: "Student",
  WORKER: "Reviewer",
  ADMIN: "Admin",
};

export async function POST(request) {
  const rate = checkRateLimit(request, { bucket: "auth-login", limit: 15, windowMs: 5 * 60_000 });
  if (!rate.allowed) return rate.response;

  const parsedBody = await readJsonBody(request);
  if (parsedBody.error) {
    return NextResponse.json({ message: parsedBody.error }, { status: parsedBody.status });
  }

  const validation = loginSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { message: validation.error.issues[0]?.message || "Invalid email or password." },
      { status: 400 },
    );
  }

  const { email, password, role, remember } = validation.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        { message: "This account has been suspended. Contact the platform administrator." },
        { status: 403 },
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { message: "This account is inactive. Contact the platform administrator." },
        { status: 403 },
      );
    }

    if (role && UI_ROLE_TO_DB[role] && user.role !== UI_ROLE_TO_DB[role]) {
      const actualLabel = DB_ROLE_LABEL[user.role] || user.role;
      return NextResponse.json(
        { message: `This account is a ${actualLabel} account. Select the ${actualLabel} tab to sign in.` },
        { status: 403 },
      );
    }

    const token = await signSessionToken(user, { remember });
    const response = NextResponse.json(serializeUser(user));
    attachSessionCookie(response, token, { remember });
    return response;
  } catch (err) {
    console.error("Login error:", err.message);
    return NextResponse.json({ message: "Unable to sign in right now." }, { status: 500 });
  }
}
