import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { resources, projects, ...data } = await req.json()

  const tech = await prisma.techStack.update({
    where: { id: params.id },
    data: {
      ...data,
      ...(resources !== undefined && {
        resources: {
          deleteMany: {},
          create: resources,
        },
      }),
    },
    include: { resources: true, projects: true },
  })
  return NextResponse.json(tech)
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.techStack.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
