import type { Difficulty, SolveStatus } from "@prisma/client"

export const periods = ["30 days", "3 months", "6 months", "1 year", "Older than 6 months", "All time", "Practice"] as const
export type Period = typeof periods[number]

export type PrepQuestion = {
    title: string
    slug: string
    difficulty: Difficulty
    topics: string[]
    frequency: number | null
}

export type Company = {
    id: string
    name: string
    target: boolean
    lists: {
        id: string
        period: Period
        snapshot: string | null
        questions: PrepQuestion[]
    }[]
}

export type TrackerEntry = {
    id: string
    name: string
    url: string | null
    solved: SolveStatus | null
    revisit: boolean
}

export function companyName(value: string) {
    return value.normalize("NFKC").trim().replace(/\s+/g, " ")
}

export function problemSlug(value: string) {
    try {
        const url = new URL(value)
        if (!/^https?:$/.test(url.protocol) || !/^(www\.)?leetcode\.com$/.test(url.hostname)) return null
        return url.pathname.match(/^\/problems\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/|$)/i)?.[1].toLowerCase() ?? null
    } catch {
        return null
    }
}

export function problemUrl(slug: string) {
    return `https://leetcode.com/problems/${slug}/`
}

function titleKey(value: string) {
    return value.trim().replace(/^\d+\.\s+/, "").toLowerCase().replace(/\s+/g, " ")
}

export type RankedQuestion = PrepQuestion & {
    companies: string[]
    record?: TrackerEntry
    done: boolean
}

export function buildPrep(companies: Company[], tracker: TrackerEntry[], period: string) {
    const bySlug = new Map<string, TrackerEntry>()
    const byTitle = new Map<string, TrackerEntry>()
    for (const record of tracker) {
        const slug = record.url && problemSlug(record.url)
        const index = slug ? bySlug : byTitle
        const key = slug || titleKey(record.name)
        if (!index.has(key) || record.solved === "Yes") index.set(key, record)
    }

    const unique = new Map<string, RankedQuestion>()
    const progress = companies.map(company => {
        const seen = new Set<string>()
        let solved = 0
        for (const list of company.lists) {
            if (period && list.period !== period) continue
            for (const q of list.questions) {
                let item = unique.get(q.slug)
                if (!item) {
                    const record = bySlug.get(q.slug) ?? byTitle.get(titleKey(q.title))
                    item = { ...q, companies: [], record, done: record?.solved === "Yes" }
                    unique.set(q.slug, item)
                } else {
                    item.topics = [...new Set([...item.topics, ...q.topics])]
                    if ((q.frequency ?? -1) > (item.frequency ?? -1)) item.frequency = q.frequency
                }
                // A company can have several snapshots of the same question.
                if (seen.has(q.slug)) continue
                seen.add(q.slug)
                item.companies.push(company.name)
                if (item.done) solved++
            }
        }
        return { company, solved, total: seen.size }
    })
    const questions = Array.from(unique.values()).sort((a, b) =>
        Number(a.done) - Number(b.done) ||
        b.companies.length - a.companies.length ||
        (b.frequency ?? -1) - (a.frequency ?? -1) ||
        a.title.localeCompare(b.title, "en")
    )
    return { questions, progress }
}
