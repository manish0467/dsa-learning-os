"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Download, X } from "lucide-react"
import toast from "react-hot-toast"
import { saveList } from "@/app/(app)/companies/actions"
import { fileLimit, parseSheet, practiceSets, periodFromFilename } from "@/lib/company-csv"
import { companyName, periods, type Company } from "@/lib/company-prep"

const field = "mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"

// Only link to known public directories. Never send the user's input to GitHub.
const directories = [
    "Accenture", "Adobe", "Airbnb", "Amazon", "Apple", "Atlassian", "Bloomberg", "Cisco", "Flipkart",
    "Goldman Sachs", "Google", "IBM", "Infosys", "Intuit", "J.P. Morgan", "LinkedIn", "Meesho",
    "Meta", "Microsoft", "Morgan Stanley", "Myntra", "Netflix", "Nvidia", "Oracle", "Paytm", "PhonePe",
    "Razorpay", "Salesforce", "Samsung", "Stripe", "Swiggy", "TCS", "Uber", "Wipro", "Zoho", "Zomato",
]

export function ImportDialog({ companies, initialSet, initialName, onClose, onSaved }: {
    companies: Company[]
    initialSet: number
    initialName: string
    onClose: () => void
    onSaved: (scope: string) => void
}) {
    const dialog = useRef<HTMLDialogElement>(null)
    const [name, setName] = useState(initialName)
    const [set, chooseSet] = useState(initialSet)
    const [file, setFile] = useState<File>()
    const [text, setText] = useState("")
    const [timeWindow, setTimeWindow] = useState("All time")
    const [snapshot, setSnapshot] = useState("")
    const [error, setError] = useState("")
    const [saving, setSaving] = useState(false)
    const custom = set === -1
    const period = custom ? timeWindow : "Practice"
    const csv = custom ? text : practiceSets[set].csv
    const company = companies.find(c => c.name.toLowerCase() === companyName(name).toLowerCase())
    const folder = directories.find(n => n.toLowerCase() === companyName(name).toLowerCase())
    const existing = company?.lists.find(l => l.period === period)

    useEffect(() => {
        const node = dialog.current!
        node.showModal()
        return () => node.close()
    }, [])

    useEffect(() => {
        if (!file) return
        if (file.size > fileLimit || !file.size) {
            setError("Choose a nonempty CSV up to 750 KB.")
            return
        }
        let cancelled = false
        file.text().then(value => {
            if (!cancelled) setText(value)
        }).catch(() => {
            if (!cancelled) setError("Couldn’t read the file.")
        })
        return () => { cancelled = true }
    }, [file])

    const preview = useMemo(() => {
        if (!csv) return null
        try {
            return { ...parseSheet(csv), error: null }
        } catch (err) {
            return { questions: null, error: err instanceof Error ? err.message : "Invalid CSV." }
        }
    }, [csv])

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!preview?.questions || saving) return
        const data = new FormData()
        data.set("name", name)
        data.set("period", period)
        data.set("snapshot", custom ? snapshot : "")
        data.set("csv", csv)
        if (existing) data.set("replaceId", existing.id)
        setSaving(true)
        setError("")
        try {
            const result = await saveList(data)
            if (result.error) {
                setError(result.error)
                return
            }
            toast.success(`Saved ${preview.questions.length} problems for ${companyName(name)}`)
            onSaved(company && !company.target ? company.id : "targets")
        } catch {
            setError("Couldn’t save your list. Please try again.")
        } finally {
            setSaving(false)
        }
    }

    return (
        <dialog ref={dialog} aria-labelledby="import-heading" onCancel={e => saving ? e.preventDefault() : onClose()}
            className="max-h-[90dvh] w-[min(94vw,520px)] overflow-y-auto rounded-2xl border bg-white p-5 text-inherit backdrop:bg-black/65 dark:bg-zinc-900 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
                <h2 id="import-heading" className="text-xl font-semibold">Add a company list</h2>
                <button aria-label="Close" onClick={onClose} disabled={saving}><X size={18} /></button>
            </div>
            <form onSubmit={submit}>
                <fieldset disabled={saving} className="min-w-0 space-y-4 text-sm">
                    <label className="block">Company
                        <input className={field} placeholder="e.g. Microsoft" required maxLength={80}
                            list="company-names" value={name} onChange={e => setName(e.target.value)} />
                    </label>
                    <datalist id="company-names">
                        {[...new Set([...companies.map(c => c.name), ...directories])].map(n => <option key={n} value={n} />)}
                    </datalist>
                    <label className="block">Source
                        <select className={field} value={set} onChange={e => {
                            chooseSet(Number(e.target.value)); setError(""); setFile(undefined); setText("")
                        }}>
                            <option value={-1}>Import a CSV</option>
                            {practiceSets.map((s, i) => <option key={s.name} value={i}>Practice · {s.name}</option>)}
                        </select>
                    </label>
                    {custom ? <>
                        {folder && (
                            <div className="space-y-2 rounded-lg border p-3 text-xs leading-relaxed">
                                <p>Open {folder} on GitHub to find a CSV. Only import data you have permission to use.</p>
                                <div className="flex flex-wrap gap-4 text-violet-700 dark:text-violet-300">
                                    <a className="underline" target="_blank" rel="noreferrer"
                                        href={`https://github.com/snehasishroy/leetcode-companywise-interview-questions/tree/master/${folder === "J.P. Morgan" ? "jpmorgan" : folder.toLowerCase().replace(/ /g, "-")}`}>
                                        snehasishroy ↗
                                    </a>
                                    <a className="underline" target="_blank" rel="noreferrer"
                                        href={`https://github.com/liquidslr/leetcode-company-wise-problems/tree/main/${encodeURIComponent(["TCS", "Razorpay"].includes(folder) ? folder.toLowerCase() : folder)}`}>
                                        liquidslr ↗
                                    </a>
                                </div>
                            </div>
                        )}
                        <div>
                            <input type="file" accept=".csv,text/csv" aria-label="Company CSV" className="w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:p-2.5 file:text-violet-800"
                                onChange={e => {
                                    const next = e.target.files?.[0]
                                    setError("")
                                    setText("")
                                    setFile(next)
                                    if (next) setTimeWindow(periodFromFilename(next.name))
                                }} />
                            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                                One company per CSV. Include Title, Difficulty and a LeetCode Link or URL. Frequency (0–100) and Topics are optional. Up to 4,000 rows or 750 KB.
                            </p>
                            <a download href="/company-template.csv" className="mt-2 inline-flex items-center gap-1.5 text-xs text-violet-700 dark:text-violet-300">
                                <Download size={13} /> Download CSV template
                            </a>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label>Time window
                                <select className={field} value={timeWindow} onChange={e => setTimeWindow(e.target.value)}>
                                    {periods.filter(p => p !== "Practice").map(p => <option key={p}>{p}</option>)}
                                </select>
                            </label>
                            <label>Snapshot date (optional)
                                <input className={field} type="date" value={snapshot} onChange={e => setSnapshot(e.target.value)} />
                            </label>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">Use the date the source was compiled. Time windows are relative to that date.</p>
                    </> : <p className="text-xs text-zinc-600 dark:text-zinc-400">This is a general practice set. It makes no claims about this company’s interviews.</p>}
                    {preview?.questions && (
                        <div className="rounded-xl bg-zinc-50 p-3 text-xs leading-relaxed dark:bg-zinc-950">
                            <p className="font-semibold">{preview.questions.length} unique problems · {preview.duplicates} duplicates</p>
                            <p className="mt-1 break-words text-zinc-600 dark:text-zinc-400">{preview.questions.slice(0, 3).map(q => q.title).join(" · ")}{preview.questions.length > 3 && " …"}</p>
                        </div>
                    )}
                    {existing && (
                        <label key={existing.id} className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
                            <input required type="checkbox" className="mt-0.5" />
                            Replace the {period} list for {company?.name} ({existing.questions.length} problems). Tracker entries are kept.
                        </label>
                    )}
                    {(error || preview?.error) && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error || preview?.error}</p>}
                    <button type="submit" disabled={!preview?.questions || !name.trim()}
                        className="w-full rounded-lg bg-violet-600 py-3 font-medium text-white hover:bg-violet-700 disabled:opacity-50">
                        {saving ? "Saving…" : existing ? "Replace list" : "Save list"}
                    </button>
                </fieldset>
            </form>
        </dialog>
    )
}
