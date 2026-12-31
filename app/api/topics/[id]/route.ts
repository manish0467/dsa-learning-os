import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json()
  const topic = await prisma.dsaTopic.update({
    where: { id: params.id },
    data: { ...body, lastReviewed: body.status === "NeedsRevision" ? new Date() : undefined },
    include: { problems: { include: { problem: true } }, resources: true },
  })
  return NextResponse.json(topic)
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.dsaTopic.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
