"""Run the real Blood window and keyboard against an isolated Sway display."""

import os
from pathlib import Path
import sqlite3
import subprocess
import tempfile
import time


def ctrl(key):
    return ["-M", "ctrl", "-k", key, "-m", "ctrl", "-s", "350"]


root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    runtime = Path(temp)
    env = dict(os.environ, XDG_RUNTIME_DIR=temp, XDG_DATA_HOME=temp,
               WLR_BACKENDS="headless", WLR_RENDERER="gles2",
               WLR_LIBINPUT_NO_DEVICES="1", XDG_CURRENT_DESKTOP="sway")
    env.setdefault("WLR_RENDER_DRM_DEVICE", "/dev/dri/renderD128")
    for key in ("WAYLAND_DISPLAY", "DISPLAY", "SWAYSOCK", "I3SOCK"):
        env.pop(key, None)
    # The private runtime directory prevents input from reaching the user's seat.
    config = runtime / "sway.conf"
    config.write_text("default_border none\noutput * mode 1200x675\nswaybg_command -\n")
    sway = subprocess.Popen(["sway", "-c", config], env=env)
    app = None
    try:
        deadline = time.monotonic() + 10
        while not list(runtime.glob("wayland-?")):
            assert sway.poll() is None and time.monotonic() < deadline, "Sway startup failed"
            time.sleep(0.05)
        env["WAYLAND_DISPLAY"] = next(runtime.glob("wayland-?")).name
        sock = next(runtime.glob("sway-ipc.*.sock"), None)
        app = subprocess.Popen([root / "dsaos"], env=env)
        win_deadline = time.monotonic() + 10
        if sock is not None:
            while time.monotonic() < win_deadline:
                assert app.poll() is None, "Window closed during startup"
                tree = subprocess.run(
                    ["swaymsg", "-s", str(sock), "-t", "get_tree"],
                    env=env, capture_output=True, text=True, timeout=5,
                )
                if '"DSAOS"' in tree.stdout:
                    break
                time.sleep(0.1)
            else:
                raise AssertionError("DSAOS window did not map before timeout")
            time.sleep(0.5)
        else:
            time.sleep(3.5)
        assert app.poll() is None, "Window closed during startup"
        # Keep one keyboard attached. Reconnecting between actions can lose
        # keystrokes during a seat capability change.
        subprocess.run([
            "wtype", "-s", "350", "-d", "65", *ctrl("2"), *ctrl("f"), "intervals", "-s", "350",
            *ctrl("Return"), *ctrl("Return"), *ctrl("Return"), "-k", "Escape", "-s", "350",
            *ctrl("6"), *ctrl("n"), "Blood", "-s", "350", *ctrl("Return"), *ctrl("q")
        ], env=env, check=True, timeout=15)
        assert app.wait(timeout=5) == 0
        db = sqlite3.connect(runtime / "dsaos" / "workspace.db")
        solved = db.execute("SELECT title FROM cards WHERE solved>0").fetchall()
        tech = db.execute("SELECT title FROM cards WHERE kind='Technology'").fetchall()
        assert solved == [("Merge Intervals",)], solved
        assert tech == [("Blood",)], tech
        db.close()
        print("OK: keyboard search, solve, navigation, create and quit")
    finally:
        if app is not None and app.poll() is None:
            app.terminate()
            app.wait(timeout=5)
        sway.terminate()
        sway.wait(timeout=5)
