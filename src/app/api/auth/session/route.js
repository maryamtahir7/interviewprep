import { NextResponse } from "next/server";
import { getCurrentUser, serializeUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(serializeUser(user));
}
