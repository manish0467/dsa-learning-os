"""Exercise the installed-format binary with no display and a disposable workspace."""

import os
from pathlib import Path
import sqlite3
import subprocess
import tempfile


def run(*args, ok=True):
    result = subprocess.run(
        [root / "dsaos", *args], env=env, capture_output=True, text=True, timeout=30
    )
    assert result.returncode == (0 if ok else 1), result
    return result.stdout


root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    env = dict(os.environ, XDG_DATA_HOME=temp)
    env.pop("DISPLAY", None)
    env.pop("WAYLAND_DISPLAY", None)
    assert "0 / 16 solved" in run("status")
    db = sqlite3.connect(Path(temp) / "dsaos" / "workspace.db")
    tables = {row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    assert {"cards", "targets", "entries", "events", "prefs", "attempts", "redos", "checks", "cf_ratings", "prefs_text"} <= tables
    assert db.execute("SELECT v FROM prefs WHERE k='start_day'").fetchone() == (20878,)
    assert db.execute("SELECT v FROM prefs WHERE k='daily_new'").fetchone() == (1,)
    db.close()
    run("status")
    run("cf", "x", ok=False)
    sheet = Path(temp) / "test list.csv"
    sheet.write_text(
        "Title,Difficulty,URL,Frequency %\n"
        "Two Sum,EASY,https://leetcode.com/problems/two-sum/,85%\n"
        "New Problem,HARD,https://leetcode.com/problems/new-problem/,33%\n"
    )
    assert "Imported 2" in run("import", "Example Inc", sheet)
    db = sqlite3.connect(Path(temp) / "dsaos" / "workspace.db")
    with db:
        db.execute("UPDATE cards SET note='keep', solved=10 WHERE link='two-sum'")
        kept = db.execute("SELECT count(*) FROM cards").fetchone()
    sheet.write_text(sheet.read_text().replace("85%", "30%"))
    run("import", "Example Inc", sheet)
    run("import", "Example B", sheet)
    assert "1 / 17 solved" in run("status")
    assert db.execute("SELECT count(*) FROM entries").fetchone() == (4,)
    assert db.execute(
        "SELECT note, solved, frequency FROM cards JOIN entries ON cards.id=entries.card "
        "WHERE company='Example Inc' AND link='two-sum'"
    ).fetchone() == ("keep", 10, 85.0)
    sheet.write_text(sheet.read_text().replace("33%", "101%"))
    run("import", "Bad", sheet, ok=False)
    assert db.execute("SELECT count(*) FROM targets").fetchone() == (2,)
    assert db.execute("SELECT count(*) FROM cards").fetchone()[0] >= kept[0]
    db.close()
    print("OK: local startup, CSV merge, persistence, migration and invalid input")
