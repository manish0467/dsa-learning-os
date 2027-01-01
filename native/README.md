# DSA Learning OS for Linux

![Practice queue with two example targets in the native Linux app](preview.png)

`dsaos` is an early native desktop version for Omarchy. The window opens on **Today**: due redos first, then this week's unsolved **Roadmap v4** problems. Open **Practice**, select a title to see the problem, then choose **LeetCode** to open it in your browser and start the problem timer (with a 45-minute "Take a hint now" nudge). **Log solve** opens a keyboard-first attempt form (minutes prefilled from the timer, hint, solution, pattern). A clean solve still schedules a review for tomorrow. Study notes save as you type.

The executable uses Blood's `ui.app` and `sql.sqlite` packages. It runs locally with no account, web server, Node.js runtime or background sync.

## Build on Omarchy

Use [Blood v0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25), Clang 19+ with LLD, a working Vulkan driver, SQLite, and the Linux development headers for Wayland, XCB, xkbcommon, FreeType, HarfBuzz and Fontconfig. Install `xdg-utils` to open links. Use a matching Linux [wgpu-native v29](https://github.com/gfx-rs/wgpu-native/releases) SDK for your CPU with these files:

```text
~/.local/wgpu-native-29/include/webgpu/webgpu.h
~/.local/wgpu-native-29/include/webgpu/wgpu.h
~/.local/wgpu-native-29/lib/libwgpu_native.so
```

Set `WGPU_PREFIX` to a different absolute SDK path if needed. For a user-local SDK, `bin/b` uses `bubblewrap` (`bwrap`) and unprivileged user namespaces to mount just the SDK's include directory read-only at `/usr/local/include` inside the build process. Blood checks header paths for external packages. You can also use a system SDK in `/usr` with `WGPU_PREFIX=/usr`. Keep the SDK library at its build location; the executable uses that path at runtime.

From the repository root:

```sh
native/bin/b pkg fetch
make -C native check
make -C native build
native/dsaos
```

`bin/b` looks for Blood in `~/.blood/bin` and then `PATH`. The first build can take several minutes. `BLOOD_JOBS` defaults to 3. Run compiler commands sequentially because they share the project cache.

To install the current build for your user:

```sh
make -C native install
```

With `~/.local/bin` on your desktop's `PATH`, search for **DSA Learning OS** in the Omarchy launcher (`Super+Space`). The icon is shared with the web app. The window reads Omarchy's `colors.toml` at startup and on `Ctrl+R`, with a dark fallback. The UI is currently in English.

## Workspace

SQLite data lives at `$XDG_DATA_HOME/dsaos/workspace.db` (default `~/.local/share/dsaos/workspace.db`). Close the app before copying or restoring the database. On the first launch each day, `dsaos` automatically saves a consistent snapshot to `$XDG_DATA_HOME/dsaos/backups/workspace-YYYYMMDD.db` and keeps the newest 14 daily backups. The desktop app does not read or migrate the web database. To try it with temporary data, run `XDG_DATA_HOME="$(mktemp -d)" native/dsaos`.

The fresh workspace includes 16 general practice problems, related topics and resource links. No company dataset is bundled. Import a UTF-8 CSV you have permission to use from **Companies → Import CSV** by entering the company and the absolute path. See [the example CSV](../public/company-template.csv). Required headers: `Title`, `Difficulty`, `Link` or `URL`. Optional: `Topics`, `Frequency` or `Frequency %` (0–100). Limit: 750 KiB and 4,000 rows.

Imports merge by LeetCode slug and keep the highest frequency for each company and problem. Use the same company spelling and capitalization when updating a list. Pause a company to exclude it from the ranking. **Up next** highlights the first unsolved result. Company problems rank by distinct active company count, highest frequency, and title. Click a company name to view just its list; click again to clear it.

The workspace migrates in place. New tables (`attempts`, `redos`, `checks`, `cf_ratings`, `cf_solved`, `cf_problems`, `contests`, `upsolves`, `sketches`, `lc_solved`, `prefs_text`, `pattern_drills`), safe additive columns (`attempts.mock`, `attempts.time_complexity`, `attempts.space_complexity`), and default prefs (`start_day` = 2027-03-01, `daily_new` = 1, `exam_mode` = 0, `cf_problems_day` = 0, `lc_total_solved` = 0, `consolidation_weeks` = `9,17,25,33,44`) are added without rewriting existing cards, targets, entries, events or prefs.

Roadmap week comes from `start_day`. Before that date the app stays on week 1 and shows a **starts Mar 1** note. A problem belongs to week `N` when its `topic` starts with `W` plus that number, for example `W03 Arrays & Hashing; Blind75; NC150; CF`. Today lists due redos, then pending contest upsolves, then unsolved Roadmap v4 problems for the current week, capped by `daily_new`. Weeks listed in `consolidation_weeks` (default `9,17,25,33,44`) show a **Revision week** banner and queue due items only, with no new problems. Press `Ctrl+E` (or click **Exam mode** on Today) to switch Today to due redos and due topic reviews only, hiding new problems. Press `Ctrl+T` (or **Focus** on Today) to toggle distraction-free focus mode showing only the current problem, the timer, and the sketch pad.

Headless commands (reload an already open window after importing):

```sh
native/dsaos status
native/dsaos import "Example Company" /absolute/path/to/questions.csv
native/dsaos cf tourist
native/dsaos cf-sync
native/dsaos lc USERNAME
native/dsaos export [path.json]
```

`dsaos cf HANDLE` fetches `https://codeforces.com/api/user.rating?handle=…` and `https://codeforces.com/api/user.status?handle=…` with `curl`, stores contest rating history, solved (`OK`) problems (contestId, index, name, rating, tags) and handle in prefs, and prints the latest rating and solved count. `dsaos cf-sync` (or **Sync problemset** inside **CF practice queue**, `Ctrl+P`) caches `https://codeforces.com/api/problemset.problems` locally, refreshing at most once per day, and suggests unsolved problems rated +100 to +300 above your rating (800–1000 for newbie/unrated), filterable by tag and opened in your browser on `Enter`. `dsaos lc USERNAME` queries public LeetCode GraphQL (`recentAcSubmissionList` and `matchedUser.submitStats`, no login/cookies), stores `lc_username` in `prefs_text`, and marks matching Roadmap v4 cards as solved on LeetCode without creating fake attempts — those cards display **solved on LC, no attempt logged** until you log an attempt. `dsaos export` prints all workspace tables as formatted JSON (or writes to `path.json` when given; **Activity → Export JSON** writes to `~/Documents/dsaos/dsaos-export-YYYYMMDD.json`).

## Shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl+1` … `Ctrl+8` | Today, Practice, Companies, Review, Topics, Tech stack, Library, Activity |
| `Ctrl+F` | Focus list search |
| `Ctrl+N` | Add an item or import a CSV |
| `Ctrl+Enter` | Open first result, submit a form, open the attempt log, or undo a solve |
| `Ctrl+S` | Save the current note |
| `Esc` | Return to the list |
| `Ctrl+L` | Cycle layout (Queue / Split / Cockpit) |
| `Ctrl+E` | Toggle exam mode (Today shows due redos and topic reviews only) |
| `Ctrl+D` | Open pattern drill flashcards |
| `Ctrl+M` | Start a 45-minute mock interview (2 problems from Done topics) |
| `Ctrl+K` | Open the weekly review screen (`Ctrl+S` exports Markdown) |
| `Ctrl+P` | Open the Codeforces practice queue (`Up`/`Down` to pick, `Enter` to open in browser) |
| `Ctrl+O` | Log a contest (LeetCode / Codeforces / CodeChef) and queue unsolved problems for upsolve |
| `Ctrl+B` | Open the problem sketch pad (`Ctrl+Z` undo, `Ctrl+Y` redo) |
| `Ctrl+G` | Open the searchable pattern book (`Ctrl+S` exports Markdown) |
| `Ctrl+T` | Toggle Today focus mode (hides sidebar; shows current problem, timer, and sketch pad) |
| `Ctrl+R` | Reload local data and colors |
| `F1` | Show shortcuts and pages |
| `Ctrl+Q`, `Ctrl+W` | Quit |

On a problem, **LeetCode** opens the problem URL and starts a live problem timer (elapsed `MM:SS`, a **Take a hint now** nudge at 45 minutes, and automatic minutes prefill in the attempt form). **Sketch** (`Ctrl+B`) opens a per-problem drawing canvas (pen, line, rectangle, arrow, text label, eraser, undo/redo, clear) stored as JSON in SQLite `sketches`, with export to SVG/PNG and `.excalidraw` in `~/Documents/dsaos/sketches/`. **Log solve** (or `Ctrl+Enter` while it is unsolved) opens the attempt form. Toggle **Hint used** and **Read solution**, enter minutes, a short pattern, and optional time/space complexity, then `Ctrl+Enter` to save. **Undo solve** still clears the solve. An attempt that used a hint or the solution schedules a redo in 3 days, then 7, then 21 after each clean redo. A missed redo resets to 3 days. Due redos appear on Today and Review. Topic review still uses SM-2.

Press `Ctrl+O` (or **Log contest** on Activity) to log LeetCode, Codeforces, or CodeChef contests (date, platform, name, solved count, rank, rating change). Any unsolved problems entered (`Title` or `Title | https://...`, comma-separated) go into Today's **Upsolve** queue right after due redos.

On **Today** or **Activity** (or via `Ctrl+K`), **Weekly review** summarizes this week's solves, attempts, missed redos, topic progress, and next week's Roadmap v4 list. Press `Ctrl+S` (or `Ctrl+Enter`) on the weekly review screen to export it as Markdown to `~/Documents/dsaos/` and copy it to the Wayland clipboard via `wl-copy`.

On **Review** (or via `Ctrl+D`), **Pattern drill** builds flashcards from problems with attempt pattern notes: recall the pattern and complexity from the title and difficulty, press `Space` or `Ctrl+Enter` to flip (revealing the pattern note plus saved time/space complexity), then grade **Again** (`1`/`a`, tomorrow) or **Good** (`2`/`g`/`Ctrl+Enter`, +1d / +3d / +7d / 2x). Press `Ctrl+G` (or **Pattern book** on Review/Activity) to browse every attempt pattern note grouped by topic tag (newest first, with problem links and search); press `Ctrl+S` to export the pattern book as Markdown to `~/Documents/dsaos/` and the clipboard.

On a topic, **Done-when check** picks two unsolved Medium problems whose topic tag matches, starts a 25-minute timer, and records pass or fail. Pass marks the topic Done. Press `Ctrl+M` (or **Start mock** on Topics) to run a 45-minute **Mock interview** with 2 random problems from topics marked Done (preferring unsolved, else oldest solved), a 5-point interview checklist (clarify, brute force, optimise, complexity, test cases), and per-problem recording with the `mock` flag. **Activity** includes a **Weak-topic panel** showing attempts, clean first-try rate, average minutes, hint/solution rates, and missed redos per week/topic tag; topics below 60% clean with at least 3 attempts are flagged on Activity and Topics.

## Feature parity

| Area | Native now | Remaining web features |
| --- | --- | --- |
| Today | Default page, roadmap week from the start date, due redos, contest upsolve queue, daily new-problem cap, revision-only consolidation weeks, exam mode (`Ctrl+E`), distraction-free focus mode (`Ctrl+T`) | Web dashboard widgets |
| Practice | Search, difficulty and status filters, stars, notes, problem timer with 45m hint nudge, built-in sketch pad (`Ctrl+B`) with SVG/PNG/Excalidraw export, public LeetCode sync (`dsaos lc`), attempt log with optional time/space complexity, solve and undo | Editing and deletion |
| Companies | CSV merge, target selection, per-company progress, ranked practice | Time windows, snapshot dates, list replacement and removal |
| Review | Due queue, redo ladder, four recall grades, spaced scheduling, pattern drill flashcards (`Ctrl+D`), searchable pattern book (`Ctrl+G`) with Markdown export | Full rating controls and weekly history |
| Topics and tech stack | Create, cycle stages, write notes, 25-minute done-when check, 45-minute mock interview (`Ctrl+M`), weak-topic alert banner | Drag-and-drop board, explicit problem links, projects and attachments |
| Library | Starter links, add links, search and star | Full catalog, fuzzy search and view preferences |
| Activity | Solve streak, 12-week heatmap (attempt-backed stats only), weak-topic diagnostics panel (<60% clean flagged), weekly review (`Ctrl+K`) with Markdown export, contest log (`Ctrl+O`), Codeforces rating history + solved sync + practice queue (`Ctrl+P`) | Year view |
| Data | Dedicated local SQLite file with additive migrations, automatic daily backups (newest 14 kept), and full JSON export (`dsaos export`) | Safe migration of existing web data |

Use the [web app](../README.md#getting-started-web) for features still in progress. Changes in one workspace do not appear in the other.

## Tests

```sh
make -C native test
make -C native build
python3 native/tests/smoke.py
```

Blood tests use in-memory databases. The smoke test runs the built executable without a display, imports sample rows, checks persistence across invocations and rejects malformed data in a temporary directory.

For a native window test, run `python3 native/tests/wayland.py` with Sway, `wtype`, and a Vulkan-capable render device (`WLR_RENDER_DRM_DEVICE` defaults to `/dev/dri/renderD128`). It starts a private headless compositor and checks the database after keyboard search, solve logging and technology creation.
