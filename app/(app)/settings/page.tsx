import { prisma } from "@/lib/prisma"
import { LeetCodeSyncClient } from "@/components/settings/LeetCodeSyncClient"

export default async function SettingsPage() {
    const settings = await prisma.settings.findUnique({ where: { id: 1 } })
    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h1 className="text-xl font-bold tracking-tight">Settings</h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Progress and bookmarks are saved on the computer running this app.
                    Everyone who opens this workspace can edit them.
                </p>
            </div>
            <LeetCodeSyncClient initialUsername={settings?.leetcodeUsername ?? null} />
        </div>
    )
}
