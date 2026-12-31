"use client"

import { createContext, useContext, useEffect, useState } from "react"

type Theme = "dark" | "light"

const ThemeContext = createContext<{
    theme: Theme
    toggle: () => void
}>({ theme: "dark", toggle: () => { } })

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>("dark")

    useEffect(() => {
        setTheme(document.documentElement.classList.contains("light") ? "light" : "dark")
    }, [])

    function toggle() {
        const next = theme === "dark" ? "light" : "dark"
        try { localStorage.setItem("theme", next) } catch { /* Storage may be disabled. */ }
        document.documentElement.classList.toggle("dark", next === "dark")
        document.documentElement.classList.toggle("light", next === "light")
        setTheme(next)
    }

    return (
        <ThemeContext.Provider value={{ theme, toggle }}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => useContext(ThemeContext)
