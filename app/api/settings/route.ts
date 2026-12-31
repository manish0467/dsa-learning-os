import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request) {
    const body = await req.json().catch(() => null)
    const username = body?.leetcodeUsername
    if (username !== null && (typeof username !== "string" || !username.trim() || username.length > 100)) {
        return NextResponse.json({ error: "Invalid LeetCode username" }, { status: 400 })
    }
    const leetcodeUsername = username?.trim() ?? null
    const settings = await prisma.settings.upsert({
        where: { id: 1 },
        create: { id: 1, leetcodeUsername },
        update: { leetcodeUsername },
    })
    return NextResponse.json(settings)
}
