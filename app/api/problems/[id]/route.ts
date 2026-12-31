import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const problem = await prisma.problem.findUnique({
    where: { id: params.id },
    include: {
      tags: { include: { tag: true } },
      topicLinks: { include: { topic: true } },
    },
  });
  if (!problem)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(problem);
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } },
) {
  const body = await req.json();
  const { tagIds, topicIds, ...data } = body;

  const tagsUpdate =
    tagIds !== undefined
      ? {
          tags: {
            deleteMany: {},
            create: tagIds.map((tagId: string) => ({ tagId })),
          },
        }
      : {};

  const topicsUpdate =
    topicIds !== undefined
      ? {
          topicLinks: {
            deleteMany: {},
            create: topicIds.map((topicId: string) => ({ topicId })),
          },
        }
      : {};

  const problem = await prisma.problem.update({
    where: { id: params.id },
    data: { ...data, ...tagsUpdate, ...topicsUpdate },
    include: {
      tags: { include: { tag: true } },
      topicLinks: { include: { topic: true } },
    },
  });

  return NextResponse.json(problem);
}

export async function DELETE(
  _: Request,
  { params }: { params: { id: string } },
) {
  await prisma.problem.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
