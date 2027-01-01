# dsaos: next features spec

Context: `dsaos` is a keyboard-first native DSA practice app (Blood language, SQLite at
`~/.local/share/dsaos/workspace.db`). It follows a roadmap that starts 2027-03-01
(`start_day` pref). The "Roadmap v4" list holds 350 LeetCode problems whose `topic`
starts with a week tag, e.g. `W03 Arrays & Hashing; Blind75; NC150; CF`.
Existing tables: cards, targets, entries, events, prefs, attempts, redos, checks,
cf_ratings, prefs_text.

## Ground rules
- Additive, idempotent migrations only (CREATE TABLE IF NOT EXISTS, safe column adds). Never rewrite or delete existing rows.
- Keyboard-first UI, consistent with existing pages and shortcuts.
- Each feature: Blood tests for its rules, README features/shortcuts/feature-parity updated.
- Must pass: `make -C native check`, `make -C native test`, `make -C native build`, `python3 native/tests/smoke.py`.
- One commit per feature, in the order below. Stop and report if one can't be done cleanly.

## Phase A: before 2027-03-01
1. **Problem timer.** Starts when the user opens LeetCode from a problem. Visible elapsed time. At 45 min, show a "take a hint now" nudge. Prefill minutes in the attempt form.
2. **Exam mode.** Pref toggle (key shortcut + Today indicator). When on, Today shows only due redos and topic reviews, no new problems.
3. **Consolidation weeks.** Weeks 9, 17, 25, 33, 44 are revision-only (store as a pref list). Today shows "Revision week" and due items only.
4. **Automatic daily backup.** On first launch each day, copy the db to `~/.local/share/dsaos/backups/workspace-YYYYMMDD.db`; keep the newest 14.

## Phase B: coaching core
5. **Weak-topic panel** (on Topics or Activity). Per week/topic tag: attempts, clean first-try rate (no hint, no solution), average minutes, hint rate, solution rate, missed redos. Flag topics below 60% clean with at least 3 attempts.
6. **Pattern drill.** Flashcard mode from attempts with a pattern note: show problem title + difficulty, user recalls the pattern, flip to reveal the note, grade (again/good). Simple spaced scheduling is fine.
7. **Mock interview mode.** Pick 2 random problems from topics marked Done (prefer unsolved, else oldest solved). 45-min clock. Checklist the user ticks: clarify, brute force, optimise, complexity, test cases. Record result per problem as an attempt with a `mock` flag.
8. **Weekly review screen.** This week's solves, attempts, missed redos, topic progress, next week's roadmap list. One key exports it as Markdown to the clipboard or a file in `~/Documents/dsaos/`.

## Phase C: Codeforces
9. **CF solved sync.** Extend `dsaos cf HANDLE` to call public `https://codeforces.com/api/user.status?handle=HANDLE` and store solved problems (contestId, index, name, rating, tags, verdict OK). Store the handle in prefs.
10. **CF practice queue.** Fetch `https://codeforces.com/api/problemset.problems` (cache it locally, refresh at most daily). Suggest unsolved problems rated current rating +100 to +300 (newbie: 800-1000), filterable by tag. Open in browser on Enter.
11. **Contest log + upsolve queue.** Manual entry for LeetCode, Codeforces and CodeChef contests: date, platform, name, solved count, rank, rating change. Each unsolved problem entered goes to an upsolve queue shown on Today after redos.

## Nice to have
- Fix: the single pre-solved seed problem should not count toward stats if it has no attempt row.
- JSON export of all data.
