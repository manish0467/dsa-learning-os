import { prisma } from "@/lib/prisma"
import { DocsClient } from "@/components/docs/DocsClient"

export const metadata = { title: "Resource library · DSA Learning OS" }

export default async function DocsPage() {
    const bookmarks = await prisma.docBookmark.findMany({
        select: { id: true, name: true, url: true, category: true, description: true, createdAt: true },
        orderBy: { createdAt: "desc" },
    })

    return (
        <DocsClient
            initialBookmarks={bookmarks.map((b) => ({
                ...b,
                createdAt: b.createdAt.toISOString(),
            }))}
        />
    )
}
