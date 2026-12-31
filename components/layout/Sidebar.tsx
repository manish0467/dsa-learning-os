"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
    Code2, Brain, Layers,
    ChevronRight, Settings, ExternalLink,
    ChevronDown, ChevronUp, Home, Menu, X, CalendarDays,
    Sun, Moon, BookOpen, Building2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AppLogo } from "@/components/shared/AppLogo"
import { useTheme } from "@/components/providers/ThemeProvider"

const NAV = [
    { href: "/", label: "Home", icon: Home },
    { href: "/leetcode", label: "LeetCode", icon: Code2 },
    { href: "/companies", label: "Company Prep", icon: Building2 },
    { href: "/dsa", label: "DSA Board", icon: Brain },
    { href: "/techstack", label: "Tech Stack", icon: Layers },
    { href: "/docs", label: "Docs", icon: BookOpen },
    { href: "/review", label: "Weekly Review", icon: CalendarDays },
    { href: "/settings", label: "Settings", icon: Settings },
]

const EXTERNAL_LINKS = [
    { href: "https://leetcode.com", label: "LeetCode", icon: "🧩" },
    { href: "https://neetcode.io", label: "NeetCode", icon: "🎯" },
    { href: "https://visualgo.net", label: "VisuAlgo", icon: "📊" },
    { href: "https://bigocheatsheet.com", label: "Big-O Sheet", icon: "⚡" },
    { href: "https://github.com", label: "GitHub", icon: "🐙" },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
    const pathname = usePathname()
    const [externalOpen, setExternalOpen] = useState(true)
    const { theme, toggle } = useTheme()

    return (
        <div className="flex flex-col h-full overflow-y-auto">
            {/* Logo */}
            <div className="flex items-center justify-between px-4 py-5 border-b border-zinc-200 dark:border-zinc-800">
                <AppLogo size={28} />
                {onClose && (
                    <button aria-label="Close menu" onClick={onClose} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors md:hidden">
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Main Nav */}
            <nav className="px-2 py-4 space-y-0.5">
                <p className="text-[10px] uppercase tracking-widest text-zinc-600 dark:text-zinc-500 px-3 pb-1.5">Navigation</p>
                {NAV.map(({ href, label, icon: Icon }) => {
                    const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            onClick={onClose}
                            className={cn(
                                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                active
                                    ? "bg-violet-500/10 text-violet-700 dark:text-violet-300"
                                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/70"
                            )}
                        >
                            <Icon size={15} />
                            {label}
                            {active && <ChevronRight size={12} className="ml-auto opacity-50" />}
                        </Link>
                    )
                })}
            </nav>

            {/* External Links — collapsible */}
            <div className="px-2 pb-4">
                <button
                    onClick={() => setExternalOpen((v) => !v)}
                    aria-expanded={externalOpen}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] uppercase tracking-widest text-zinc-600 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-400 transition-colors"
                >
                    <span>Quick Links</span>
                    {externalOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                </button>

                {externalOpen && (
                    <div className="mt-1 space-y-0.5">
                        {EXTERNAL_LINKS.map(({ href, label, icon }) => (
                            <a
                                key={href}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-zinc-600 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-all group"
                            >
                                <span className="text-base leading-none">{icon}</span>
                                <span className="flex-1">{label}</span>
                                <ExternalLink size={11} className="opacity-0 group-hover:opacity-50 transition-opacity" />
                            </a>
                        ))}
                    </div>
                )}
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            <div className="border-t border-zinc-200 dark:border-zinc-800 p-3">
                <button onClick={toggle}
                    className="flex w-full items-center gap-2.5 rounded-lg p-2 text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                    Switch to {theme === "dark" ? "light" : "dark"} mode
                </button>
            </div>
        </div>
    )
}

export function Sidebar() {
    const [mobileOpen, setMobileOpen] = useState(false)

    return (
        <>
            {/* Mobile hamburger — shown in topbar area */}
            <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden fixed top-3.5 left-4 z-50 p-1.5 rounded-md text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all"
                aria-label="Open menu"
            >
                <Menu size={20} />
            </button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Mobile drawer */}
            <aside
                className={cn(
                    "md:hidden fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 transition-transform duration-300 ease-in-out",
                    mobileOpen ? "translate-x-0" : "invisible -translate-x-full"
                )}
            >
                <SidebarContent onClose={() => setMobileOpen(false)} />
            </aside>

            {/* Desktop sidebar */}
            <aside className="hidden md:flex w-56 shrink-0 flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 h-screen">
                <SidebarContent />
            </aside>
        </>
    )
}
