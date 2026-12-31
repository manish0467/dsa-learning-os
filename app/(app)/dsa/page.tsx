import { prisma } from "@/lib/prisma"
import { DsaBoardClient } from "@/components/dsa/DsaBoardClient"

export default async function DsaPage() {
  const topics = await prisma.dsaTopic.findMany({
    select: {
      id: true,
      name: true,
      status: true,
      confidence: true,
      lastReviewed: true,
      order: true,
      problems: { select: { problemId: true } },
    },
    orderBy: { order: "asc" },
  })

  return <DsaBoardClient initialTopics={topics as any} />
}
