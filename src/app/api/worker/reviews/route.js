import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const { user, error } = await requireAuth(["WORKER", "ADMIN"]);
  if (error) return error;

  const reviews = await prisma.workerReview.findMany({
    where: { assignment: { workerId: user.id } },
    include: {
      answer: true,
      assignment: {
        include: {
          session: {
            include: {
              user: { select: { name: true } },
              jobRole: { select: { title: true } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    reviews.map((r) => ({
      id: r.id,
      user: r.assignment?.session?.user?.name || "Student",
      jobRole: r.assignment?.session?.jobRole?.title || "Role",
      type: r.assignment?.session?.interviewType || "Technical",
      reviewedOn: r.createdAt.toISOString().slice(0, 10),
      aiScore: Math.round(r.answer?.totalScore ?? 0),
      finalScore: Math.round(r.score),
      feedback: r.feedback,
    })),
  );
}
