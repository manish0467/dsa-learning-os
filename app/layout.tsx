import type { Metadata } from "next"
import Script from "next/script"
import { ThemeProvider } from "@/components/providers/ThemeProvider"
import { ThemedToaster } from "@/components/providers/ThemedToaster"
import "@fontsource-variable/inter/wght.css"
import "@fontsource-variable/jetbrains-mono/wght.css"
import "./globals.css"

export const metadata: Metadata = {
    title: "DSA Learning OS",
    description: "Track LeetCode, DSA topics, and your tech stack journey",
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="font-sans antialiased">
                <Script id="theme-init" strategy="beforeInteractive">
                    {`(() => {
                        let light = false;
                        try { light = localStorage.getItem("theme") === "light"; } catch {}
                        document.documentElement.classList.toggle("dark", !light);
                        document.documentElement.classList.toggle("light", light);
                    })();`}
                </Script>
                <ThemeProvider>
                    {children}
                    <ThemedToaster />
                </ThemeProvider>
            </body>
        </html>
    )
}
