import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export async function GET() {
  const topics = await prisma.dsaTopic.findMany({
    select: { id: true, name: true, order: true },
    orderBy: { name: "asc" },
  })
  return NextResponse.json(topics)
}

export async function POST(req: Request) {
  const body = await req.json()
  const topic = await prisma.dsaTopic.create({
    data: body,
    include: { problems: true, resources: true },
  })
  return NextResponse.json(topic, { status: 201 })
}
