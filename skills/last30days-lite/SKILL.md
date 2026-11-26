---
name: last30days-lite
description: Quick research on what people said about a topic in the last 30 days (Reddit, Hacker News, YouTube, GitHub, Polymarket, web). Default for "last30days" requests; use the full last30days skill only for --discover trend sweeps or multi-entity comparisons.
---

# last30days-lite

Runs the engine from the installed upstream `last30days` skill and skips its long playbook.

## Run

Use one command; add flags only when the user asks for them.

```powershell
uv run --offline --no-project --python 3.14 python "$HOME/.agents/skills/last30days/scripts/last30days.py" "<topic>" --quick --emit=compact --no-browser-cookies --save-dir "$HOME/Documents/Last30Days"
```

- Deeper or broader: replace `--quick` with `--deep`.
- Other window: `--days N`. Limit sources: `--search reddit,hackernews`.
- A run takes 30-120 seconds; give it a timeout of at least 300 seconds.
- If the engine fails, run it with `--diagnose` and report which sources are missing; do not substitute web searches.

## Answer

- Follow the synthesis rules printed in the engine output: write "What I learned" prose with linked sources, and keep its footer.
- Say when evidence is thin, as the engine's Freshness section reports, rather than filling gaps from memory.
