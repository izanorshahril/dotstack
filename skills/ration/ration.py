"""Plan usage left per provider, most to spare first. Read-only: runs no model and spends nothing.

python -I ration.py [--claude WEEKLY_USED% WEEKLY_RESET_ISO [5H_USED%]]

spare = weekly % left minus the % of the week left: above 0 the plan outlasts its week at an even pace.
ok is false when the 5-hour window is nearly used up or the week is almost empty.
Codex and Agy are read from their own CLIs; Claude Code has no such command, so pass its figures.
Only percentages and times are printed. Exit 1 when nothing could be read.
"""
import concurrent.futures as cf, datetime as dt, json, shutil, subprocess, sys, tempfile, threading

NOW = dt.datetime.now(dt.timezone.utc)
CWD = tempfile.gettempdir()
MIN_5H, MIN_WEEK = 20, 5


def iso(text):
    t = dt.datetime.fromisoformat(text.replace("Z", "+00:00"))
    return t if t.tzinfo else t.astimezone()


def row(name, week_used, reset, five_used):
    days = max(0.0, min(7.0, (reset - NOW).total_seconds() / 86400)) if reset else 7.0
    left = 100 - week_used
    five = None if five_used is None else round(100 - five_used)
    return dict(plan=name, spare=round(left - days / 7 * 100), week_left=round(left), days_to_reset=round(days, 1),
                five_hour_left=five, ok=left >= MIN_WEEK and (five is None or five >= MIN_5H))


def codex():
    exe = shutil.which("codex.exe") or shutil.which("codex")
    if not exe:
        raise FileNotFoundError("codex not on PATH")
    p = subprocess.Popen([exe, "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, cwd=CWD)
    stop = threading.Timer(30, p.kill)
    stop.start()
    try:
        def send(**m):
            p.stdin.write(json.dumps(m).encode() + b"\n")
            p.stdin.flush()

        def reply(i):
            for line in p.stdout:
                m = json.loads(line)
                if m.get("id") == i:
                    return m["result"]
            raise RuntimeError("no answer")
        send(id=1, method="initialize", params={"clientInfo": {"name": "ration", "version": "1"}})
        reply(1)
        send(method="initialized", params={})
        send(id=2, method="account/rateLimits/read", params=None)  # read only: never call .../consume
        limits = reply(2)["rateLimits"]
    finally:
        stop.cancel()
        p.kill()
    w = {x["windowDurationMins"]: x for x in (limits.get("primary"), limits.get("secondary")) if x}
    week = w[10080]
    return row("codex", week["usedPercent"], dt.datetime.fromtimestamp(week["resetsAt"], dt.timezone.utc), w.get(300, {}).get("usedPercent"))


def agy():
    exe = shutil.which("agy.exe") or shutil.which("agy")
    if not exe:
        raise FileNotFoundError("agy not on PATH")
    out = subprocess.run([exe, "--print", "/usage", "--output-format", "json", "--print-timeout", "30s"],
                         stdin=subprocess.DEVNULL, capture_output=True, timeout=40, cwd=CWD).stdout
    group = next(g for g in json.loads(out)["command"]["data"]["groups"] if "Gemini" in g["name"])
    b = {x["window"]: x for x in group["buckets"]}
    week = b["weekly"]
    five = next((x for k, x in b.items() if k != "weekly"), None)
    return row("agy", 100 * (1 - week["remaining_fraction"]), iso(week["reset_time"]) if week.get("reset_time") else None,
               None if five is None else 100 * (1 - five["remaining_fraction"]))


rows = []
if "--claude" in sys.argv:
    a = sys.argv[sys.argv.index("--claude") + 1:]
    if len(a) < 2:
        sys.exit("--claude needs WEEKLY_USED% WEEKLY_RESET_ISO [5H_USED%]")
    rows.append(row("claude", float(a[0]), iso(a[1]), float(a[2]) if len(a) > 2 else None))
with cf.ThreadPoolExecutor() as ex:
    for name, job in [(f.__name__, ex.submit(f)) for f in (codex, agy)]:
        try:
            rows.append(job.result())
        except Exception as e:
            print(f"{name}: not read ({type(e).__name__})", file=sys.stderr)
for r in sorted(rows, key=lambda r: (not r["ok"], -r["spare"])):
    print(json.dumps(r))
sys.exit(0 if rows else 1)
