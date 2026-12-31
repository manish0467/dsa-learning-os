import { prisma } from "@/lib/prisma"
import type { Company } from "@/lib/company-prep"
import { CompanyPrep } from "@/components/companies/CompanyPrep"

export const metadata = { title: "Company Prep · DSA Learning OS" }

export default async function CompaniesPage() {
    const [companies, tracker, tags] = await Promise.all([
        prisma.prepCompany.findMany({
            orderBy: [{ target: "desc" }, { name: "asc" }],
            select: {
                id: true, name: true, target: true,
                lists: {
                    orderBy: { updatedAt: "desc" },
                    select: { id: true, period: true, snapshot: true, questions: true },
                },
            },
        }),
        prisma.problem.findMany({
            orderBy: { createdAt: "desc" },
            select: { id: true, name: true, url: true, solved: true, revisit: true },
        }),
        prisma.tag.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    ])
    return <CompanyPrep companies={companies as Company[]} tracker={tracker} tags={tags} />
}
