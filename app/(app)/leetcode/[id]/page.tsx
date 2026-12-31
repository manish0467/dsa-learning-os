import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ProblemDetail } from "@/components/leetcode/ProblemDetail"

export default async function ProblemPage({ params }: { params: { id: string } }) {
  const problem = await prisma.problem.findUnique({
    where: { id: params.id },
    include: {
      tags: { include: { tag: true } },
      topicLinks: { include: { topic: true } },
    },
  })

  if (!problem) notFound()

  return <ProblemDetail problem={problem as any} />
}
