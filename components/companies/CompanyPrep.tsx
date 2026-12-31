"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUpRight, Boxes, CheckCircle2, FileUp, GitBranch, Github, Search, Star, X } from "lucide-react"
import toast from "react-hot-toast"
import { removeList, setTarget } from "@/app/(app)/companies/actions"
import { buildPrep, periods, problemUrl, type Company, type RankedQuestion, type TrackerEntry } from "@/lib/company-prep"
import { practiceSets } from "@/lib/company-csv"
import type { TagType } from "@/types"
import { cn } from "@/lib/utils"
import { ProblemModal } from "@/components/leetcode/ProblemModal"
import { ImportDialog } from "./ImportDialog"

const muted = "text-zinc-600 dark:text-zinc-400"
const panel = "rounded-xl border bg-white dark:bg-zinc-900"
const field = "min-w-0 rounded-lg border bg-white p-2.5 text-sm dark:bg-zinc-900"
const accent = "text-violet-700 dark:text-violet-300"
const difficultyColor = {
    Easy: "text-emerald-700 dark:text-emerald-300",
    Medium: "text-amber-700 dark:text-amber-300",
    Hard: "text-rose-700 dark:text-rose-300",
}

export function CompanyPrep({ companies, tracker, tags }: {
    companies: Company[]
    tracker: TrackerEntry[]
    tags: TagType[]
}) {
    const router = useRouter()
    const [dialog, setDialog] = useState<{ set: number; name: string }>()
    const [logging, setLogging] = useState<RankedQuestion>()
    const [busy, setBusy] = useState(false)
    const [scope, setScope] = useState("targets")
    const [period, setPeriod] = useState("")
    const [search, setSearch] = useState("")
    const [difficulty, setDifficulty] = useState("")
    const [status, setStatus] = useState("")
    const [shared, setShared] = useState(false)
    const [limit, setLimit] = useState(30)

    const total = useMemo(() => buildPrep(companies, tracker, ""), [companies, tracker])
    const targets = companies.filter(c => c.target).length
    const selected = useMemo(() => companies.filter(c =>
        scope === "all" || (scope === "targets" ? c.target : c.id === scope)
    ), [scope, companies])
    const { questions } = useMemo(() => buildPrep(selected, tracker, period), [selected, tracker, period])
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase()
        return questions.filter(q => {
            if (difficulty && q.difficulty !== difficulty) return false
            if (shared && q.companies.length < 2) return false
            if (status === "pending" && q.done) return false
            if (status === "solved" && !q.done) return false
            if (status === "review" && !q.record?.revisit) return false
            return !term || [q.title, q.slug, ...q.topics, ...q.companies].some(s => s.toLowerCase().includes(term))
        })
    }, [search, difficulty, shared, status, questions])
    const next = filtered.find(q => !q.done)

    function reset(nextScope = "targets") {
        setScope(nextScope)
        setPeriod("")
        setSearch("")
        setDifficulty("")
        setStatus("")
        setShared(false)
        setLimit(30)
    }

    async function update(action: () => Promise<void>) {
        setBusy(true)
        try {
            await action()
        } catch {
            toast.error("Couldn’t update your list. Refresh and try again.")
        } finally {
            setBusy(false)
        }
    }

    function deleteList(company: Company, list: Company["lists"][number]) {
        if (!confirm(`Remove ${company.name} · ${list.period}? Your LeetCode tracker will be kept.`)) return
        void update(async () => {
            await removeList(company.id, list.id)
            reset()
            toast.success("List removed")
        })
    }

    return (
        <div className="mx-auto max-w-7xl space-y-7">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight">Company Prep</h1>
                    <p className={cn("mt-2 text-sm", muted)}>Star target companies to prioritize problems they share.</p>
                </div>
                <button onClick={() => setDialog({ set: -1, name: companies.find(c => c.id === scope)?.name ?? "" })} className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">
                    <FileUp size={16} /> Import CSV
                </button>
            </header>

            {!companies.length ? (
                <section className="space-y-4">
                    <div className={cn(panel, "p-6 sm:p-8")}>
                        <h2 className="text-xl font-semibold">Build your first company plan</h2>
                        <p className={cn("mt-2 max-w-2xl text-sm leading-relaxed", muted)}>
                            Import a company’s problem list or choose a general practice set below. Problems you’ve already solved in the tracker count automatically.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {["Google", "Amazon", "Microsoft", "Meta", "Flipkart", "Zoho", "TCS", "Infosys"].map(name => (
                                <button key={name} onClick={() => setDialog({ set: -1, name })} className={cn("rounded-full border px-3 py-2 text-sm hover:border-violet-400", accent)}>
                                    {name}
                                </button>
                            ))}
                            <button onClick={() => setDialog({ set: -1, name: "" })} className={cn("px-2 text-sm", muted)}>Other company →</button>
                        </div>
                        <div className="mt-6 grid gap-4 lg:grid-cols-2">
                            {practiceSets.map((s, i) => {
                                const Icon = i ? GitBranch : Boxes
                                return (
                                    <button key={s.name} onClick={() => setDialog({ set: i, name: "" })}
                                        className="rounded-xl border bg-zinc-50 p-5 text-left hover:border-violet-400 dark:bg-zinc-950">
                                        <Icon className={accent} size={22} />
                                        <h3 className="mt-4 font-semibold">{s.name}</h3>
                                        <p className={cn("mt-1 text-sm", muted)}>{s.description}</p>
                                        <span className={cn("mt-5 block text-sm font-medium", accent)}>Add 10 practice problems →</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                </section>
            ) : (
                <>
                    <section>
                        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                            <h2 className="font-semibold">Companies <span className={cn("ml-1 text-xs font-normal", muted)}>{targets} targeted</span></h2>
                            <button className={cn("text-sm font-medium", accent)} onClick={() => setDialog({ set: 0, name: "" })}>+ Add practice set</button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {total.progress.map(({ company, solved, total }) => (
                                <article key={company.id} className={cn(panel, "min-w-0 p-4", scope === company.id && "border-violet-400 dark:border-violet-400")}>
                                    <div className="flex items-center justify-between gap-2">
                                        <button onClick={() => reset(company.id)} className="min-w-0 break-words text-left font-semibold hover:underline">{company.name}</button>
                                        <button disabled={busy} aria-pressed={company.target} aria-label={`Target ${company.name}`}
                                            onClick={() => update(() => setTarget(company.id, !company.target))}
                                            className={cn("shrink-0 rounded-md p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800", company.target ? "text-amber-500" : muted)}>
                                            <Star size={17} className={company.target ? "fill-current" : ""} />
                                        </button>
                                    </div>
                                    <div className={cn("mb-2 mt-3 flex justify-between text-xs tabular-nums", muted)}>
                                        <span>{solved} / {total} solved</span>
                                        <span>{Math.round(100 * solved / total)}%</span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                                        <div className="h-full bg-violet-500" style={{ width: `${100 * solved / total}%` }} />
                                    </div>
                                    <ul className="mt-3 space-y-1">
                                        {company.lists.map(list => (
                                            <li key={list.id} className={cn("flex items-center justify-between gap-1 text-xs", muted)}>
                                                <button className="text-left hover:underline" onClick={() => { reset(company.id); setPeriod(list.period) }}>
                                                    {list.period} · {list.questions.length} problems
                                                    {list.period !== "Practice" && ` · ${list.snapshot ?? "Undated"}`}
                                                </button>
                                                <button aria-label={`Remove ${company.name} ${list.period}`} disabled={busy}
                                                    onClick={() => deleteList(company, list)} className="p-1.5 hover:text-rose-500"><X size={14} /></button>
                                            </li>
                                        ))}
                                    </ul>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-semibold">Practice queue</h2>
                            <span role="status" className={cn("text-xs", muted)}>
                                {filtered.length} problems · {filtered.filter(q => q.companies.length > 1).length} shared
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2" onChange={() => setLimit(30)}>
                            <div className="relative min-w-0 basis-full grow lg:basis-48">
                                <Search size={15} className="absolute left-3 top-3.5 text-zinc-500" />
                                <input data-prep-search value={search} aria-label="Search practice queue"
                                    placeholder="Problem, topic or company" onChange={e => setSearch(e.target.value)}
                                    onKeyDown={e => { if (e.key === "Escape") { setSearch(""); e.currentTarget.blur() } }}
                                    className={cn(field, "w-full pl-9")} />
                            </div>
                            <select aria-label="Companies" value={scope} onChange={e => setScope(e.target.value)} className={cn(field, "max-w-full")}>
                                <option value="targets">My targets</option>
                                <option value="all">All companies</option>
                                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <select aria-label="Time window" value={period} onChange={e => setPeriod(e.target.value)} className={field}>
                                <option value="">All lists</option>
                                {periods.filter(p => companies.some(c => c.lists.some(l => l.period === p))).map(p => <option key={p}>{p}</option>)}
                            </select>
                            <select aria-label="Difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value)} className={field}>
                                <option value="">All difficulties</option>
                                {Object.keys(difficultyColor).map(d => <option key={d}>{d}</option>)}
                            </select>
                            <select aria-label="Solve status" value={status} onChange={e => setStatus(e.target.value)} className={field}>
                                <option value="">All statuses</option>
                                <option value="pending">Unsolved</option>
                                <option value="solved">Solved</option>
                                <option value="review">Revisit</option>
                            </select>
                            <label className="flex items-center gap-2 px-2 text-sm">
                                <input type="checkbox" checked={shared} onChange={e => setShared(e.target.checked)} className="accent-violet-600" />
                                Shared only
                            </label>
                        </div>
                        {next && (
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-300 bg-violet-100/60 p-4 dark:border-violet-400/30 dark:bg-violet-400/10">
                                <div className="min-w-0">
                                    <h3 className="break-words font-semibold"><span className={accent}>Up next · </span>{next.title}</h3>
                                    <p className={cn("mt-1 text-xs leading-relaxed", muted)}>
                                        Ranked by company overlap, then highest listed frequency. {next.companies.length} {next.companies.length === 1 ? "company" : "companies"} in your selection.
                                    </p>
                                </div>
                                <a href={problemUrl(next.slug)} target="_blank" rel="noopener noreferrer" className={cn("flex items-center gap-1.5 text-sm font-semibold", accent)}>
                                    Practice on LeetCode <ArrowUpRight size={15} />
                                </a>
                            </div>
                        )}
                        {!filtered.length ? (
                            <div className={cn(panel, "p-8 text-center text-sm")}>
                                <p>{!selected.length ? "Star a company to build your target queue." : "No problems match these filters."}</p>
                                <button onClick={() => reset("all")} className={cn("mt-3", accent)}>Show all problems</button>
                            </div>
                        ) : (
                            <ol className={cn(panel, "divide-y dark:divide-zinc-800")}>
                                {filtered.slice(0, limit).map(q => (
                                    <li key={q.slug} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4">
                                        <div className="min-w-0 basis-full sm:flex-1">
                                            <a href={problemUrl(q.slug)} target="_blank" rel="noopener noreferrer"
                                                className="break-words text-sm font-semibold hover:underline">{q.title} <ArrowUpRight className="inline" size={14} /></a>
                                            <p className={cn("mt-1.5 break-words text-xs leading-relaxed", muted)}>
                                                <span className={difficultyColor[q.difficulty]}>{q.difficulty}</span>
                                                {q.topics.length > 0 && ` · ${q.topics.join(", ")}`}
                                            </p>
                                        </div>
                                        <div className="min-w-0 flex-1 text-xs sm:max-w-[32%]">
                                            <p className="break-words leading-relaxed">{q.companies.join(" · ")}</p>
                                            <p className={cn("mt-1", muted)}>{q.frequency === null ? "Frequency unavailable" : `Peak frequency: ${q.frequency}%`}</p>
                                        </div>
                                        <div className="w-28 text-right text-xs">
                                            {q.record ? (
                                                <Link href={`/leetcode/${q.record.id}`} className={cn("hover:underline", q.done ? "text-emerald-600 dark:text-emerald-300" : accent)}>
                                                    {q.done && <CheckCircle2 size={13} className="mr-1 inline" />}
                                                    {q.record.revisit ? "Revisit" : q.done ? "Solved" : "Attempted"} →
                                                </Link>
                                            ) : (
                                                <button onClick={() => setLogging(q)} className={cn("rounded-lg border px-3 py-2 font-medium hover:border-violet-400", accent)}>Log solve</button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                        {limit < filtered.length && <button onClick={() => setLimit(limit + 30)} className={cn("text-sm", accent)}>Show more problems</button>}
                        <p className={cn("text-xs leading-relaxed", muted)}>
                            Progress counts tracker entries marked Yes, including LeetCode sync. Frequencies come from imported snapshots. Practice sets are general exercises.
                        </p>
                    </section>
                </>
            )}
            <footer className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-5 text-xs", muted)}>
                <span className="inline-flex items-center gap-2"><Github size={15} /> Supported CSV formats:</span>
                <a className="underline underline-offset-4" href="https://github.com/snehasishroy/leetcode-companywise-interview-questions" target="_blank" rel="noreferrer">snehasishroy</a>
                <a className="underline underline-offset-4" href="https://github.com/liquidslr/leetcode-company-wise-problems" target="_blank" rel="noreferrer">liquidslr</a>
                <span>Import only lists you have permission to use.</span>
            </footer>
            {dialog && <ImportDialog companies={companies} initialSet={dialog.set} initialName={dialog.name}
                onClose={() => setDialog(undefined)} onSaved={scope => { setDialog(undefined); reset(scope) }} />}
            {logging && (
                <ProblemModal problem={null} defaults={{ name: logging.title, url: problemUrl(logging.slug), difficulty: logging.difficulty }}
                    tags={tags} onSaved={() => { setLogging(undefined); router.refresh() }}
                    onDeleted={() => {}} onClose={() => setLogging(undefined)} />
            )}
        </div>
    )
}
