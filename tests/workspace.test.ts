import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { copyFileSync, cpSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { PrismaClient } from "@prisma/client"

test("a fresh local workspace persists progress without any account or database credentials", async () => {
    const dir = mkdtempSync(join(tmpdir(), "dsa-workspace-"))
    const db = new PrismaClient({ datasourceUrl: `file:${join(dir, "workspace.db")}` })
    try {
        copyFileSync("prisma/schema.prisma", join(dir, "schema.prisma"))
        cpSync("prisma/migrations", join(dir, "migrations"), { recursive: true })
        const env = { ...process.env }
        delete env.DATABASE_URL
        delete env.DIRECT_URL
        execFileSync(process.execPath, [require.resolve("prisma/build/index.js"), "migrate", "deploy"], {
            cwd: dir, env,
        })

        await db.problem.create({ data: { name: "Two Sum", difficulty: "Easy", solved: "Yes" } })
        await db.docBookmark.create({ data: { name: "Reference", url: "https://example.org/" } })
        await db.settings.create({ data: { id: 1, leetcodeUsername: "learner" } })
        await db.$disconnect()

        assert.equal((await db.problem.findFirstOrThrow()).solved, "Yes")
        assert.equal(await db.docBookmark.count(), 1)
        assert.equal((await db.settings.findUniqueOrThrow({ where: { id: 1 } })).leetcodeUsername, "learner")
    } finally {
        await db.$disconnect()
        rmSync(dir, { recursive: true, force: true })
    }
})
