import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const problems = await prisma.problem.findMany({
    include: {
      tags: { include: { tag: true } },
      topicLinks: { select: { topicId: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(problems);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { tagIds, topicIds, ...data } = body;

  const problem = await prisma.problem.create({
    data: {
      ...data,
      tags: { create: (tagIds ?? []).map((tagId: string) => ({ tagId })) },
      topicLinks: {
        create: (topicIds ?? []).map((topicId: string) => ({ topicId })),
      },
    },
    include: {
      tags: { include: { tag: true } },
      topicLinks: { select: { topicId: true } },
    },
  });

  return NextResponse.json(problem, { status: 201 });
}
