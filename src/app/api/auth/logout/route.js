import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser, invalidateUserCache } from "@/lib/auth";

export async function POST() {
  const user = await getCurrentUser();
  if (user) invalidateUserCache(user.id);
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
