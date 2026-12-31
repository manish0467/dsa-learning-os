# DSA Learning OS

A local, open-source workspace for LeetCode practice, DSA topics and spaced review. No account or cloud setup is required.

## Linux desktop · in development

The [native app](native/README.md) is the new development focus. It uses Anomaly’s Blood, SQLite and a native GPU-rendered window on Omarchy. It runs independently of Node.js and the web server.

The web app remains available while the desktop app reaches [feature parity](native/README.md#feature-parity). **The two versions use separate databases.** Your existing web history stays in `prisma/workspace.db`; the native version starts with a fresh workspace. Do not point one app at the other's SQLite file.

## Web app

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss)

---

## Web features

**Resource library** — open `/docs` to search by title, topic, description or domain and star resources. The search falls back to fuzzy matching for typos. Share filtered links like `/docs#dsa` and switch between cards and a compact list. View and theme preferences stay in the browser.

**Keyboard shortcuts** — `/` focuses search on the dashboard or in the library. `Ctrl/⌘ + K` opens the command palette. `Esc` clears a focused library search.

**LeetCode Tracker** — log every problem you solve with difficulty, time taken, patterns, mistakes, and confidence. Tag by topic, flag for revisit, and sync directly from LeetCode.

**Company Prep** — open `/companies` with `G` then `C`. Star companies, see progress for each, and filter the practice queue by company, list window, difficulty, status or shared problems. `/` focuses the queue search.

**DSA Study Board** — a Kanban board to manage your DSA topics across four stages: Not Started, In Progress, Needs Revision, and Done. Drag cards between columns and attach notes and resources to each topic.

**Problem–Topic Linking** — link any LeetCode problem directly to one or more DSA topics. See exactly which problems reinforce which concepts.

**Spaced Repetition (SM-2)** — uses the SM-2 algorithm to automatically schedule topic reviews. Rate your recall (0–5) after each session and the next review date is calculated for you. Due topics surface on the dashboard every day.

**Weekly Review** — a dedicated page showing your week-by-week activity: problems solved by day, topics reviewed, average SM-2 rating, and a full problem list. Navigate backwards through any previous week.

**Tech Stack Tracker** — track technologies you want to learn, are currently learning, or are comfortable with. Attach resources and projects to each entry.

**Activity Heatmap** — GitHub-style solve heatmap to visualise your consistency over the past year.

**Solve Streak** — tracks your current daily solving streak.

---

## Using Company Prep

1. Open Company Prep from the sidebar or press `G` then `C`.
2. Pick a general practice set or import one UTF-8 CSV per company and time window. [Download the template](public/company-template.csv). The importer accepts the header formats used by [snehasishroy](https://github.com/snehasishroy/leetcode-companywise-interview-questions) and [liquidslr](https://github.com/liquidslr/leetcode-company-wise-problems). Only import data you have permission to use. No third-party company dataset is bundled or automatically fetched.
3. Include `Title`, `Difficulty` and `Link` or `URL` (a LeetCode problem URL). `Frequency` (0–100, optional `%`) and `Topics` are optional. Quote fields containing commas. Each file is limited to 750 KiB and 4,000 data rows.
4. Check the time window and enter the source's snapshot date if known. A 30-day window refers to that snapshot. Importing the same company and window again requires explicit replacement confirmation.

The queue prioritizes unsolved problems by number of distinct selected companies, then highest reported frequency, then title. A question in multiple time windows counts once per company. Tracker entries match by LeetCode URL slug or, for entries without a recognized URL, by normalized title. Only `Solved = Yes` counts toward progress. Removing or replacing a list preserves tracker entries and notes.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | SQLite |
| ORM | Prisma |
| Styling | Tailwind CSS |
| Rich Text | Tiptap |
| Drag & Drop | @hello-pangea/dnd |
| State | Zustand + SWR |

---

## Getting Started (web)

Use Node.js 22.12+ and npm. No `.env` file is required.

```bash
git clone https://github.com/Alenbosh/dsa-learning-os.git
cd dsa-learning-os
npm ci
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Startup applies the SQLite migrations and adds the default problem tags. To run a production build locally, run `npm run build` and then `npm start`.

### Where your data lives

The app uses one workspace per installation. Problems, notes, reviews, company lists, bookmarks and the optional LeetCode username live in `prisma/workspace.db`. Git ignores this file. Stop the server before copying it for a backup or restoring it.

**Keep the server private.** Both start commands bind to `127.0.0.1`. Anyone who can reach the server can read, change and delete data. If you host it elsewhere, provide your own access controls and persistent storage.

LeetCode sync is optional. Verifying a public username or importing submissions contacts LeetCode. The tracker and study tools work without it.

**Upgrading from the PostgreSQL version:** the local workspace starts empty. The app ignores previous database and OAuth settings. It never imports or modifies existing Supabase data. Keep a backup of your previous database if you need that history.

---

## Project Structure

```
native/                 # Linux desktop app (Blood)
app/
├── (app)/              # Workspace routes
│   ├── page.tsx        # Dashboard / Home
│   ├── docs/           # Resources and saved bookmarks
│   ├── companies/      # Company targets, CSV import and recommendations
│   ├── leetcode/       # LeetCode tracker
│   ├── dsa/            # DSA Study Board
│   ├── review/         # Weekly Review
│   ├── techstack/      # Tech Stack tracker
│   └── settings/       # Settings & LeetCode sync
├── api/                # API routes
│   ├── problems/
│   ├── topics/
│   ├── review/         # SM-2 spaced repetition
│   ├── weekly-review/
│   └── techstack/
components/
├── dsa/                # DSA board components + SpacedRepetitionQueue
├── leetcode/           # Problem table, modal, heatmap
├── review/             # WeeklyReviewClient
├── layout/             # Sidebar, Topbar
└── shared/             # StatsCard
prisma/
└── schema.prisma       # Full DB schema
```

---

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Generate Prisma client + build
npm run lint         # Run Next.js lint checks
npm test             # Check local storage, catalog, search, CSV import and recommendations
npm run db:setup     # Apply local migrations and seed default tags
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed default problem tags
```

---

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Problem notes with code blocks (Tiptap editor)
- [ ] LeetCode contest tracker
- [ ] Export progress as PDF
- [x] Dark/light theme toggle
- [ ] Shared profiles / leaderboard

---

## License

Copyright (c) 2026 Manish Rajak

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

