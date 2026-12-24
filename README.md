# Dotstack

A Windows-first setup for AI coding agents: one set of global instructions shared by every harness, a model fleet for delegation, our own skills, and Claude Code mods.
Shell and terminal personalization rides along in `configs/`.

```text
dotstack/
├── agents/   Global AGENTS.md, the model fleet and the Windows tools reference
├── skills/   Our own agent skills
├── mods/     Links to our own Claude Code mods
└── configs/  Shell, terminal, prompt, Git and editor personalization
```

## agents

One instruction file serves every harness.
[`agents/AGENTS.md`](agents/AGENTS.md) mirrors the global file at `%APPDATA%\agents\AGENTS.md`, and each harness's own global path (Codex, Claude Code, Copilot, Gemini, pi, omp, Grok, opencode, Kilo, Goose, Zed) is a hard link to it, so one edit reaches all of them.

| File | Role |
| --- | --- |
| [`AGENTS.md`](agents/AGENTS.md) | Preferences a model cannot infer: work style, safety, lessons, output, Git and docs. Names no model, harness, project or computer |
| [`FLEET.md`](agents/FLEET.md) | Model and effort per role (lead, worker, review, exploration, research), read before delegating; skills that name their own models override it |
| [`WINDOWS-TOOLS.md`](agents/WINDOWS-TOOLS.md) | Full reference for the `windows-agent-tools` helper |

Keep `AGENTS.md` short and general; task-specific procedures belong in skills.
`FLEET.md` is a plain copy, not hard-linked.

Rules for one computer go in an optional `AGENTS.local.md` beside the live `AGENTS.md`: which harnesses it has, how they may start each other, default tools.
It is private and has no copy here.
Start it with this frontmatter and hard-link it to the paths below; Codex loads only one global file, so `AGENTS.md` tells it to read this one.

```yaml
---
applyTo: "**"
trigger: always_on
---
```

| Harness | Shared `AGENTS.md` | `AGENTS.local.md` |
| --- | --- | --- |
| GitHub Copilot CLI and VS Code | `~/.copilot/copilot-instructions.md` | `~/.copilot/instructions/local.instructions.md` |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude/rules/local.md` |
| Antigravity | `~/.gemini/GEMINI.md` | `~/.gemini/config/rules/local.md` |
| Codex | `~/.codex/AGENTS.md` | read on request from `AGENTS.md` |

On a computer that only has Copilot, one copy is enough; run this from a clone of this repository after backing up any file already there:

```powershell
New-Item -ItemType Directory -Force "$HOME\.copilot" | Out-Null; Copy-Item agents\AGENTS.md "$HOME\.copilot\copilot-instructions.md"
```

`copilot instruction list` shows what Copilot CLI loads.
Leave `FLEET.md` out there unless you rewrite it for the models that computer has; without it, agents use the harness's default model.

Hard links break when an editor saves by replacing the file, so check the link count after edits, from a linked path outside AppData:

```powershell
fsutil hardlink list "$HOME\.agents\AGENTS.md"
```

Sync the mirror, then confirm it matches:

```powershell
Copy-Item "$env:APPDATA\agents\AGENTS.md" agents\AGENTS.md
```

```powershell
(Get-FileHash "$env:APPDATA\agents\AGENTS.md").Hash -eq (Get-FileHash agents\AGENTS.md).Hash
```

## skills

Skills follow the shared `SKILL.md` format, so any harness that reads `~/.agents/skills` can use them.

| Skill | Purpose |
| --- | --- |
| [`high-council`](skills/high-council/SKILL.md) | Review or advice from three providers' strongest models in scored rounds; runs only when asked |
| [`xhigh-council`](skills/xhigh-council/SKILL.md) | The costlier tier at xhigh effort with stronger seats; manual invocation only, falls back to `high-council` |
| [`windows-agent-tools`](skills/windows-agent-tools/SKILL.md) | Tool diagnosis, bounded reads and searches, and skill validation on Windows; carries `agent-tools.ts` |
| [`handoff`](skills/handoff/SKILL.md) | Writes a handoff file into the repo, rebuilds state from the last Claude Code, Codex or Antigravity session, or explains what happened in one |
| [`release`](skills/release/SKILL.md) | Semver bump, tag, build and GitHub release with downloadable assets, as a preview or full release; runs only when asked |
| [`code-review`](skills/code-review/SKILL.md) | Reviews a change for defects, for what it can damage or expose, and against its spec and the repo's rules |
| [`remedy`](skills/remedy/SKILL.md) | Reviews a change once at medium effort, confirms the findings and fixes them while the reviewer's cache is warm |
| [`reckon`](skills/reckon/SKILL.md) | Settles many small judgements with the cheapest judge that is right: code, a decision model, then a stronger one; carries `reckon.py` |
| [`ration`](skills/ration/SKILL.md) | Decides which agent does which piece of work by the plan usage each has left; carries `ration.py` |
| [`research`](skills/research/SKILL.md) | Answers a question from primary sources, or reports what people said about a topic recently |
| [`scout`](skills/scout/SKILL.md) | Sends three small models from three providers over the same docs, code, pages or images, then merges and verifies their lists |
| [`diagnose`](skills/diagnose/SKILL.md) | Finds the root cause of a bug, failure, hang or slowdown by reproducing it first |
| [`architecture`](skills/architecture/SKILL.md) | Finds where a codebase's structure makes changes hard, and helps design module boundaries |
| [`agent-guidance`](skills/agent-guidance/SKILL.md) | Writes, reviews and refreshes `AGENTS.md`, `CLAUDE.md`, `FLEET.md` and skills |
| [`reforge`](skills/reforge/SKILL.md) | Turns repeated mistakes, in one project or across several, into checks or clearer guidance; manual invocation only |
| [`reconfirm`](skills/reconfirm/SKILL.md) | Settles the decisions only the user can make before work starts: defaults to veto, then at most three questions a round; manual invocation only |
| [`redraw`](skills/redraw/SKILL.md) | Shows a decision, risk check, process or numbers as one visual card; carries `card.html`, an offline page for decision and risk cards |
| [`namae`](skills/namae/SKILL.md) | Finds a name that fits the user's other projects, with a conflict check and, if the user agrees, ideas from other models |

Install a skill by copying its folder to `~/.agents/skills/<name>`; a junction from `~/.claude/skills` to that folder lets Claude Code see the same copies.
Copy again after every change, and keep `agent-tools.ts` with the `windows-agent-tools` skill.

## mods

Our Claude Code mods live in their own repositories; [`mods/README.md`](mods/README.md) lists them with install lines.

| Mod | Purpose |
| --- | --- |
| [cache-seer](https://github.com/izanorshahril/cache-seer) | Usage and prompt-cache band, cold-send guard and keepwarm |
| [harness-seer](https://github.com/izanorshahril/harness-seer) | Runs Codex and Agy alongside Claude subagents and shows them in one pane |

## configs

Personalization for PowerShell, Windows Terminal, Starship, Command Prompt with Clink, Git and Neovim.
Files are plain copies: copy one to its live location after changing it, and copy back when a tool rewrites its own settings, stripping machine-specific paths and names first.

Two complete setups carry their own scripts and READMEs:

| Path | For |
| --- | --- |
| [`configs/windows/`](configs/windows/README.md) | Restricted Windows workstations: cmd with Clink, Starship and Git Bash |
| [`configs/work/`](configs/work/README.md) | Office machines: adds PowerShell profiles, Windows Terminal and shims |
