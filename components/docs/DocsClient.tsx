"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
    ArrowUpRight, BookOpen, Boxes, Braces, BrainCircuit, Database, GitBranch,
    LayoutGrid, List, Loader2, Monitor, Network, Search, Server, Smartphone, Star,
    Terminal, Wrench, X,
} from "lucide-react"
import toast from "react-hot-toast"
import { CATALOG_CATEGORIES, DOCS_CATALOG, type CatalogCategory } from "@/lib/docs-catalog"
import { createResourceSearch, resourceDomain, type Resource } from "@/lib/resource-search"
import { cn } from "@/lib/utils"

interface Bookmark extends Resource {
    id: string
    createdAt: string
}

const icons = {
    All: Boxes, DSA: GitBranch, Language: Braces, Frontend: Monitor, Backend: Server,
    Database, DevOps: Terminal, Mobile: Smartphone, Tool: Wrench, CS: Network, "AI/ML": BrainCircuit,
}
const views = { cards: LayoutGrid, list: List }
type View = keyof typeof views
type Sort = "relevance" | "name" | "recent"
const viewKey = "dsa:library:view"
const muted = "text-zinc-600 dark:text-zinc-400"
const active = "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200"
const control = "rounded-lg p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800"

export function DocsClient({ initialBookmarks }: { initialBookmarks: Bookmark[] }) {
    const router = useRouter()
    const [bookmarks, setBookmarks] = useState(initialBookmarks)
    const [pending, setPending] = useState(new Set<string>())
    const [starredOnly, setStarredOnly] = useState(false)
    const [query, setQuery] = useState("")
    const [category, setCategory] = useState<CatalogCategory>("All")
    const [view, setView] = useState<View>("cards")
    const [sort, setSort] = useState<Sort>("relevance")
    const input = useRef<HTMLInputElement>(null)

    useEffect(() => {
        try {
            if (localStorage.getItem(viewKey) === "list") setView("list")
        } catch { /* Keep the default if storage is disabled. */ }

        function readCategory() {
            const hash = location.hash.slice(1).toLowerCase()
            setCategory(CATALOG_CATEGORIES.find(c => c.toLowerCase() === hash) ?? "All")
        }
        readCategory()
        window.addEventListener("hashchange", readCategory)
        return () => window.removeEventListener("hashchange", readCategory)
    }, [])

    const saved = useMemo(() => new Map(bookmarks.map(b => [b.url, b])), [bookmarks])
    const source = starredOnly ? bookmarks : DOCS_CATALOG
    const search = useMemo(() => createResourceSearch<Resource>(source), [source])
    const matches = useMemo(() => search(query), [query, search])
    const results = useMemo(() => {
        const filtered = matches.filter(r => category === "All" || r.category === category)
        if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name))
        if (sort === "recent") {
            filtered.sort((a, b) => (saved.get(b.url)?.createdAt ?? "").localeCompare(saved.get(a.url)?.createdAt ?? ""))
        }
        return filtered
    }, [category, matches, sort, saved])

    function chooseCategory(next: CatalogCategory) {
        setCategory(next)
        window.location.hash = next.toLowerCase()
    }

    function changeView(next: View) {
        setView(next)
        try { localStorage.setItem(viewKey, next) } catch { /* Session-only preference. */ }
    }

    async function toggleStar(entry: Resource) {
        if (pending.has(entry.url)) return
        setPending(prev => new Set(prev).add(entry.url))
        const bookmark = saved.get(entry.url)
        try {
            const response = bookmark
                ? await fetch(`/api/docs/bookmarks/${bookmark.id}`, { method: "DELETE" })
                : await fetch("/api/docs/bookmarks", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(entry),
                })
            if (!response.ok) throw new Error()
            if (bookmark) {
                setBookmarks(prev => prev.filter(b => b.id !== bookmark.id))
            } else {
                const added: Bookmark = await response.json()
                setBookmarks(prev => [added, ...prev])
            }
            // The route handler updates the DB, but Next also retains a copy
            // of the server-rendered bookmark list for client-side navigation.
            router.refresh()
            toast.success(`${bookmark ? "Removed" : "Starred"} ${entry.name}`)
        } catch {
            toast.error("Couldn’t update your bookmarks. Please try again.")
        } finally {
            setPending(prev => {
                const next = new Set(prev)
                next.delete(entry.url)
                return next
            })
        }
    }

    return (
        <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Resource library</h1>
                    <p className={cn("mt-2 text-sm", muted)}>
                        Search the catalog or revisit your starred resources.
                    </p>
                </div>
                <button aria-pressed={starredOnly} onClick={() => {
                    setStarredOnly(!starredOnly)
                    if (sort === "recent") setSort("relevance")
                }} className={cn("flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium",
                    starredOnly ? active : muted)}>
                    <Star size={16} className={starredOnly ? "fill-current" : ""} /> Starred ({bookmarks.length})
                </button>
            </div>

            <div className="relative my-7">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input data-library-search ref={input} value={query} onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === "Escape") {
                            setQuery("")
                            e.currentTarget.blur()
                        }
                    }}
                    placeholder="Search by topic, technology or site…"
                    aria-label="Search resources" autoComplete="off" spellCheck={false}
                    className="h-[54px] w-full rounded-xl border bg-white pl-12 pr-12 text-sm placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none dark:bg-zinc-900 dark:placeholder:text-zinc-400" />
                {query
                    ? <button aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus() }}
                        className={cn(control, "absolute right-3 top-1/2 -translate-y-1/2")}><X size={16} /></button>
                    : <kbd className={cn("absolute right-4 top-1/2 -translate-y-1/2 rounded border px-2 py-0.5 text-xs", muted)}>/</kbd>}
            </div>

            <div className="grid gap-4 xl:grid-cols-[190px_minmax(0,1fr)] xl:gap-9">
                <nav aria-label="Resource categories" className="hidden space-y-1 xl:block">
                    {CATALOG_CATEGORIES.map(c => {
                        const Icon = icons[c]
                        return (
                            <button key={c} onClick={() => chooseCategory(c)} aria-pressed={c === category}
                                className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                                    c === category ? active : `${muted} hover:bg-zinc-200 dark:hover:bg-zinc-900`)}>
                                <Icon size={16} />{c}
                                <span className="ml-auto font-mono text-xs">
                                    {c === "All" ? matches.length : matches.filter(r => r.category === c).length}
                                </span>
                            </button>
                        )
                    })}
                </nav>
                <section className="min-w-0">
                    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
                        <select aria-label="Category" className="rounded-lg border bg-white p-2 dark:bg-zinc-900 xl:hidden"
                            value={category} onChange={e => chooseCategory(e.target.value as CatalogCategory)}>
                            {CATALOG_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                        <span role="status" className={cn("mr-auto text-xs sm:text-sm", muted)}>
                            {results.length} <span className="hidden sm:inline">resource{results.length !== 1 && "s"}</span>
                        </span>
                        <select aria-label="Sort resources" value={sort} onChange={e => setSort(e.target.value as Sort)}
                            className={cn("rounded-md bg-transparent py-2 text-xs sm:text-sm", muted)}>
                            <option value="relevance">{query.trim() ? "Relevance" : "Default"}</option>
                            <option value="name">Name A–Z</option>
                            {starredOnly && <option value="recent">Most recent</option>}
                        </select>
                        <div className="flex gap-0.5 sm:ml-3">
                            {(Object.keys(views) as View[]).map(v => {
                                const Icon = views[v]
                                return <button key={v} aria-label={`Show ${v}`} aria-pressed={view === v}
                                    onClick={() => changeView(v)} className={cn(control, view === v ? active : muted)}>
                                    <Icon size={17} />
                                </button>
                            })}
                        </div>
                    </div>
                    {!results.length ? (
                        <div className="flex flex-col items-center gap-3 py-16 text-center">
                            <BookOpen size={26} className={muted} />
                            <p>{starredOnly && !bookmarks.length ? "No starred resources yet" : "No matching resources"}</p>
                            <button className="text-sm text-violet-700 dark:text-violet-300" onClick={() => {
                                chooseCategory("All")
                                setQuery("")
                                setStarredOnly(false)
                                setSort("relevance")
                                input.current?.focus()
                            }}>Browse all resources</button>
                        </div>
                    ) : (
                        <ul className={view === "cards" ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-3" : "divide-y border-y dark:divide-zinc-800"}>
                            {results.map(entry => {
                                const domain = resourceDomain(entry.url)
                                const starred = saved.has(entry.url)
                                const cards = view === "cards"
                                return (
                                    <li key={entry.url} className={cn("group relative flex min-w-0 items-start [content-visibility:auto]",
                                        cards ? "rounded-xl border bg-white p-5 hover:border-violet-400 dark:bg-zinc-900 [contain-intrinsic-size:auto_158px]"
                                            : "gap-2 py-4 [contain-intrinsic-size:auto_68px]")}>
                                        <div className="min-w-0 flex-1">
                                            <div className={cn("flex gap-2", cards ? "mb-3 flex-col" : "flex-wrap items-center")}>
                                                <span className="text-xs font-medium text-violet-700 dark:text-violet-300">{entry.category || "Other"}</span>
                                                <a href={domain ? entry.url : undefined} target="_blank" rel="noopener noreferrer"
                                                    className="break-words font-semibold tracking-tight after:absolute after:inset-0 group-hover:text-violet-700 dark:group-hover:text-cyan-300">
                                                    {entry.name} <ArrowUpRight size={15} className="inline-block text-zinc-500" />
                                                </a>
                                                <span className={cn("truncate font-mono text-[11px]", muted)}>{domain || "Unavailable URL"}</span>
                                            </div>
                                            <p className={cn("mt-1 text-[13px] leading-relaxed", muted)}>{entry.description}</p>
                                        </div>
                                        <button aria-label={`Star ${entry.name}`} aria-pressed={starred}
                                            onClick={() => toggleStar(entry)} disabled={pending.has(entry.url)}
                                            className={cn(control, "relative -mt-2", starred ? "text-amber-500" : muted)}>
                                            {pending.has(entry.url) ? <Loader2 size={16} className="animate-spin" />
                                                : <Star size={16} className={starred ? "fill-current" : ""} />}
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    )
}
