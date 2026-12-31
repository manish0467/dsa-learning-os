"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { companyName, periods, type Period } from "@/lib/company-prep"
import { parseSheet } from "@/lib/company-csv"

export async function saveList(data: FormData) {
    const name = companyName(String(data.get("name") ?? ""))
    const key = name.toLowerCase()
    const period = String(data.get("period"))
    const snapshot = String(data.get("snapshot") ?? "") || null
    const replaceId = String(data.get("replaceId") ?? "")
    const csv = data.get("csv")
    if (!name || name.length > 80 || !periods.includes(period as Period) || typeof csv !== "string") {
        return { error: "Check the company name, list and time window." }
    }
    if (snapshot && (!/^\d{4}-\d{2}-\d{2}$/.test(snapshot) || !Number.isFinite(Date.parse(snapshot)) ||
        new Date(snapshot).toISOString().slice(0, 10) !== snapshot || Date.parse(snapshot) > Date.now() + 86400000)) {
        return { error: "Enter the date the list was compiled." }
    }

    let questions
    try {
        questions = parseSheet(csv).questions
    } catch (err) {
        return { error: err instanceof Error ? err.message : "Invalid CSV." }
    }

    try {
        await prisma.$transaction(async tx => {
            const company = await tx.prepCompany.upsert({
                where: { key },
                create: { key, name },
                update: { name },
                select: { id: true },
            })
            const companyId = company.id
            // Changing a snapshot requires confirmation for the exact list previewed.
            if (replaceId) {
                await tx.prepList.delete({ where: { id: replaceId, companyId, period } })
            }
            await tx.prepList.create({ data: { companyId, period, snapshot, questions }, select: { id: true } })
        })
    } catch {
        return { error: "Couldn’t save this list. Refresh to check for newer imports and try again." }
    }
    revalidatePath("/companies")
    return { error: null }
}

export async function setTarget(id: string, target: boolean) {
    if (typeof id !== "string" || typeof target !== "boolean") throw new Error("Invalid target")
    await prisma.prepCompany.update({ where: { id }, data: { target } })
    revalidatePath("/companies")
}

export async function removeList(companyId: string, id: string) {
    if (typeof companyId !== "string" || typeof id !== "string") throw new Error("Invalid list")
    await prisma.$transaction([
        prisma.prepList.delete({ where: { id, companyId } }),
        prisma.prepCompany.deleteMany({ where: { id: companyId, lists: { none: {} } } }),
    ])
    revalidatePath("/companies")
}
