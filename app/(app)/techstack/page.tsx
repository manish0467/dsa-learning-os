import { prisma } from "@/lib/prisma"
import { TechStackClient } from "@/components/techstack/TechStackClient"

export default async function TechStackPage() {
  const techStack = await prisma.techStack.findMany({
    include: { resources: true, projects: true },
    orderBy: { order: "asc" },
  })

  return <TechStackClient initialStack={techStack as any} />
}
