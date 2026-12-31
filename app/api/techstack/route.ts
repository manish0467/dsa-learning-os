import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const { resources, projects, ...data } = await req.json()

  const tech = await prisma.techStack.create({
    data: {
      ...data,
      resources: { create: resources ?? [] },
      projects: { create: projects ?? [] },
    },
    include: { resources: true, projects: true },
  })
  return NextResponse.json(tech, { status: 201 })
}
