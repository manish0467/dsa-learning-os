import Fuse from "fuse.js"

export interface Resource {
    name: string
    url: string
    category: string | null
    description: string | null
}

export function resourceDomain(url: string) {
    try {
        const { protocol, hostname } = new URL(url)
        return protocol === "https:" || protocol === "http:" ? hostname.replace(/^www\./, "") : ""
    } catch {
        return ""
    }
}

export function createResourceSearch<T extends Resource>(entries: T[]) {
    const indexed = entries.map(entry => ({
        entry,
        name: entry.name.toLowerCase(),
        category: entry.category?.toLowerCase(),
        description: entry.description?.toLowerCase(),
        domain: resourceDomain(entry.url),
    }))
    const fuse = new Fuse(indexed, {
        keys: [
            { name: "name", weight: 0.6 },
            { name: "category", weight: 0.15 },
            { name: "description", weight: 0.15 },
            { name: "domain", weight: 0.1 },
        ],
        threshold: 0.26,
        ignoreLocation: true,
    })
    return (text: string) => {
        const query = text.trim().toLowerCase()
        if (!query) return entries
        // Keep common keystrokes cheap and literal. Only rank fuzzy matches
        // when there are no exact hits anywhere in the index.
        const groups: T[][] = [[], [], [], [], []]
        for (const { entry, name, category, description, domain } of indexed) {
            if (name === query) groups[0].push(entry)
            else if (name.startsWith(query)) groups[1].push(entry)
            else if (name.includes(query)) groups[2].push(entry)
            else if (category?.includes(query) || domain.includes(query)) groups[3].push(entry)
            else if (description?.includes(query)) groups[4].push(entry)
        }
        const exact = groups.flat()
        return exact.length ? exact : fuse.search(query).map(({ item }) => item.entry)
    }
}
