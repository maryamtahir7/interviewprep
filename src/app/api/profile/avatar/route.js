import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache, requireAuth, serializeUser } from "@/lib/auth";
import { StorageConfigError, uploadAvatarFile } from "@/lib/storage/avatarStorage";

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const avatarUrl = await uploadAvatarFile(file, user.id);

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl },
      include: { profile: true },
    });

    invalidateUserCache(user.id);
    return NextResponse.json(serializeUser(updated));
  } catch (err) {
    if (err instanceof StorageConfigError) {
      return NextResponse.json({ message: err.message }, { status: 501 });
    }
    return NextResponse.json(
      { message: err?.message || "Unable to upload avatar image." },
      { status: 400 },
    );
  }
}
