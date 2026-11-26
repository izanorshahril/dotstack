# Mods

Our Claude Code mods each live in their own repository, and changes go there.

| Mod | Purpose | Repository |
| --- | --- | --- |
| cache-seer | Usage and cache band, cold-send guard, keepwarm, and one idle compaction before an idle session's cache goes cold | [izanorshahril/cache-seer](https://github.com/izanorshahril/cache-seer) |
| harness-seer | Runs Codex and Agy read-only and shows them with Claude subagents and background tasks in one pane | [izanorshahril/harness-seer](https://github.com/izanorshahril/harness-seer) |

Install a mod from a shell, as its README shows:

```bash
claude plugin install cache-seer --marketplace izanorshahril/cache-seer
```

```bash
claude plugin marketplace add izanorshahril/harness-seer
```

```bash
claude plugin install harness-seer@harness-seer
```
