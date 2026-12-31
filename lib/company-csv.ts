import Papa from "papaparse"
import { problemSlug, type Period, type PrepQuestion } from "./company-prep"

export const fileLimit = 750 * 1024
const difficulties = ["Easy", "Medium", "Hard"] as const

export function periodFromFilename(name: string): Period {
    const stem = name.toLowerCase().replace(/\.csv$/, "").replace(/^\d+\.\s*/, "").replace(/[-_]/g, " ")
    switch (stem) {
        case "thirty days": case "30 days": return "30 days"
        case "three months": case "3 months": return "3 months"
        case "six months": case "6 months": return "6 months"
        case "more than six months": return "Older than 6 months"
        case "one year": case "1 year": return "1 year"
        default: return "All time"
    }
}

export function parseSheet(text: string) {
    if (new TextEncoder().encode(text).length > fileLimit) throw new Error("Choose a CSV under 750 KB.")
    if (text.includes("\0")) throw new Error("Use a UTF-8 CSV file.")
    const { data, errors } = Papa.parse<string[]>(text, {
        delimiter: ",", skipEmptyLines: "greedy", preview: 4002,
    })
    if (errors.length) throw new Error(`CSV error: ${errors[0].message}`)
    const headers = data.shift()?.map(h => h.toLowerCase().replace(/[^a-z]/g, "")) ?? []
    const column = (...names: string[]) => headers.findIndex(h => names.includes(h))
    const titleIndex = column("title", "name", "problem", "problemname", "question")
    const linkIndex = column("link", "url", "problemlink", "problemurl", "leetcodeurl")
    const difficultyIndex = column("difficulty", "level")
    const frequencyIndex = column("frequency", "frequencypercent", "freq")
    const topicsIndex = column("topics", "topic", "tags")
    if ([titleIndex, linkIndex, difficultyIndex].includes(-1)) {
        throw new Error("Include Title, Difficulty and Link (or URL) in the first row.")
    }
    if (!data.length || data.length > 4000) throw new Error("Each list must contain 1–4,000 data rows.")

    const unique = new Map<string, PrepQuestion>()
    for (const [index, row] of data.entries()) {
        const error = (reason: string) => new Error(`Row ${index + 2}: ${reason}`)
        if (row.length !== headers.length) throw error("Check the column count. Quote fields that contain commas.")
        const title = row[titleIndex].trim()
        if (!title || title.length > 200) throw error("Use a title of 1–200 characters.")
        const slug = problemSlug(row[linkIndex].trim())
        if (!slug || slug.length > 220) throw error("Use a leetcode.com/problems/… link.")
        const difficulty = difficulties.find(d => d.toLowerCase() === row[difficultyIndex].trim().toLowerCase())
        if (!difficulty) throw error("Difficulty must be Easy, Medium or Hard.")
        const raw = row[frequencyIndex]?.trim()
        const frequency = raw ? Number(raw.replace(/%$/, "")) : null
        if (raw && (!/^\d+(?:\.\d+)?\s*%?$/.test(raw) || Number(frequency) > 100)) {
            throw error("Frequency must be a number from 0 to 100.")
        }
        const topics = (row[topicsIndex] ?? "").split(/[,;|]/).map(t => t.trim()).filter(Boolean)
        if (topics.length > 30 || topics.some(t => t.length > 80)) throw error("Too many or overly long topics.")
        const prev = unique.get(slug)
        if (!prev || (frequency ?? -1) > (prev.frequency ?? -1)) {
            unique.set(slug, { title, slug, difficulty, frequency, topics })
        }
    }
    return { questions: Array.from(unique.values()), duplicates: data.length - unique.size }
}

// Original study selections, independent of any company's reported interviews.
const common = `Title,Difficulty,Link,Topics
Two Sum,Easy,https://leetcode.com/problems/two-sum/,Hash Map
Valid Parentheses,Easy,https://leetcode.com/problems/valid-parentheses/,Stack
Binary Search,Easy,https://leetcode.com/problems/binary-search/,Binary Search
Merge Intervals,Medium,https://leetcode.com/problems/merge-intervals/,Sorting
`

export const practiceSets = [
    {
        name: "Core patterns",
        description: "Arrays, hash maps, sliding windows and dynamic programming.",
        csv: common + `Best Time to Buy and Sell Stock,Easy,https://leetcode.com/problems/best-time-to-buy-and-sell-stock/,Array
Valid Anagram,Easy,https://leetcode.com/problems/valid-anagram/,Hash Map
3Sum,Medium,https://leetcode.com/problems/3sum/,Two Pointers
Longest Substring Without Repeating Characters,Medium,https://leetcode.com/problems/longest-substring-without-repeating-characters/,Sliding Window
House Robber,Medium,https://leetcode.com/problems/house-robber/,Dynamic Programming
Trapping Rain Water,Hard,https://leetcode.com/problems/trapping-rain-water/,Two Pointers`,
    },
    {
        name: "Data structures",
        description: "Linked lists, trees, graph traversal and priority queues.",
        csv: common + `Reverse Linked List,Easy,https://leetcode.com/problems/reverse-linked-list/,Linked List
Maximum Depth of Binary Tree,Easy,https://leetcode.com/problems/maximum-depth-of-binary-tree/,Tree
LRU Cache,Medium,https://leetcode.com/problems/lru-cache/,Design
Number of Islands,Medium,https://leetcode.com/problems/number-of-islands/,Graph
Course Schedule,Medium,https://leetcode.com/problems/course-schedule/,Topological Sort
Merge k Sorted Lists,Hard,https://leetcode.com/problems/merge-k-sorted-lists/,Heap`,
    },
]
