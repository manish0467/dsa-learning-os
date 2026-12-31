import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { parseSheet, periodFromFilename, practiceSets } from "../lib/company-csv"
import { buildPrep, companyName, type Company, type TrackerEntry } from "../lib/company-prep"

const header = "Difficulty,Title,Frequency,Acceptance Rate,Link,Topics"
const rows = `${header}
MEDIUM,"Intervals, Merged",92.5,0.72,https://leetcode.com/problems/merge-intervals/description/,"Array, Sorting"
Easy,Two Sum,100%,0.52,https://leetcode.com/problems/two-sum/,Hash Map
Easy,Two Sum,40,0.52,https://www.leetcode.com/problems/two-sum/?x=1,Array`
const other = `ID,URL,Title,Difficulty,Acceptance %,Frequency %
1,https://leetcode.com/problems/two-sum,Two Sum,EASY,50%,55%
2,https://leetcode.com/problems/binary-search/,Binary Search,Easy,60%,15.4%`

test("imports both company CSV formats, canonicalizes URLs and keeps the highest frequency", () => {
    assert.equal(periodFromFilename("1. Thirty Days.csv"), "30 days")
    assert.equal(periodFromFilename("more-than-six-months.csv"), "Older than 6 months")
    const result = parseSheet("\ufeff" + rows.replace(/\n/g, "\r\n"))
    assert.equal(result.duplicates, 1)
    assert.deepEqual(result.questions[0], {
        title: "Intervals, Merged", slug: "merge-intervals", topics: ["Array", "Sorting"],
        difficulty: "Medium", frequency: 92.5,
    })
    assert.equal(result.questions[1].frequency, 100)
    assert.equal(parseSheet(other).questions[1].frequency, 15.4)
    assert.equal(companyName("   North   Star  "), "North Star")
})

test("rejects malformed sheets, unsafe links, unrecognized difficulties and invalid scores", () => {
    assert.throws(() => parseSheet(header), /data rows/)
    assert.throws(() => parseSheet("Name,Level\nProblem,Easy"), /Title/)
    assert.throws(() => parseSheet(rows.replace("leetcode.com", "leetcode.com.example.org")), /Row 2/)
    assert.throws(() => parseSheet(rows.replace("MEDIUM", "Impossible")), /Difficulty/)
    assert.throws(() => parseSheet(rows.replace("92.5", "101")), /Frequency/)
    assert.throws(() => parseSheet(rows.replace('"Array, Sorting"', "Array, Sorting")), /column count/)
    assert.throws(() => parseSheet("x".repeat(750 * 1024 + 1)), /750 KB/)
})

test("practice sets and the CSV template carry no reported company frequency", () => {
    for (const { csv } of practiceSets) {
        const { questions } = parseSheet(csv)
        assert.equal(questions.length, 10)
        assert.ok(questions.every(q => q.frequency === null))
    }
    assert.equal(parseSheet(readFileSync("public/company-template.csv", "utf8")).questions.length, 2)
})

const companies: Company[] = [
    { name: "One", id: "1", target: true, lists: [
        { id: "a", period: "All time", snapshot: null, questions: parseSheet(rows).questions },
        { id: "b", period: "30 days", snapshot: null, questions: parseSheet(rows).questions },
    ] },
    { name: "Two", id: "2", target: true, lists: [
        { id: "c", period: "30 days", snapshot: null, questions: parseSheet(other).questions },
    ] },
]

test("overlap counts distinct companies, and a single solve counts in each relevant list", () => {
    const tracker: TrackerEntry[] = [
        { id: "1", name: "Different spelling", url: "https://leetcode.com/problems/two-sum/solutions/", solved: "Yes", revisit: true },
        { id: "2", name: "1. Binary Search", url: null, solved: "Hint", revisit: false },
    ]
    const { questions, progress } = buildPrep(companies, tracker, "")
    assert.deepEqual(progress.map(p => [p.solved, p.total]), [[1, 2], [1, 2]])
    assert.deepEqual(questions.map(q => q.slug), ["merge-intervals", "binary-search", "two-sum"])
    assert.equal(questions[1].record?.id, "2")
    assert.equal(questions[1].done, false)
    assert.deepEqual(questions[2].companies, ["One", "Two"])
    assert.equal(questions[2].record?.revisit, true)
    assert.equal(buildPrep(companies, tracker, "All time").questions.length, 2)
})

test("shared problems outrank higher-frequency single-company problems", () => {
    const low = { ...companies[0].lists[0].questions[1], frequency: 10 }
    const one = { ...companies[0], lists: [{ ...companies[0].lists[0], questions: [low, companies[0].lists[0].questions[0]] }] }
    const { questions } = buildPrep([one, companies[1]], [], "")
    assert.equal(questions[0].slug, "two-sum")
    assert.equal(questions[0].frequency, 55)
    assert.equal(questions[1].frequency, 92.5)
})
