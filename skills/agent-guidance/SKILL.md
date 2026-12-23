---
name: agent-guidance
description: Write, review or refresh what agents read - AGENTS.md, CLAUDE.md, FLEET.md and skills. Use when creating or editing one of these files, syncing global instructions between harnesses, or updating guidance after a model or harness release.
---

# Agent guidance

Keep guidance small, true and in one place.
A review request gets recommendations; edit when the user asks for changes, and change an `AGENTS.md` only with their yes.

## Where things go

| Content | Home |
| --- | --- |
| Preferences and limits that hold for every agent, model, project and computer | Global `AGENTS.md`; name no model, harness, project or personal path in it |
| Rules for one computer: its harnesses, launchers and default tools | `AGENTS.local.md` beside the global file; private, never in a repository |
| Facts, commands and rules of one project | That project's `AGENTS.md`; its `CLAUDE.md` only imports it with `@AGENTS.md` |
| Model and effort per role | `FLEET.md`, never in a skill unless the skill is about specific models |
| A procedure needed only sometimes | A skill |
| Anything a machine can check | A test, lint rule or hook, not prose |

## Writing

- Write what the agent cannot find by looking: unwritten conventions, reasons, traps. Point to files and commands for the rest.
- State the behaviour wanted, with its reason when the reason is not obvious. Keep "never" for real limits.
- Use plain, specific words. Emphasis, capitals and "be thorough" do not help current models; a checkable finish line does.
- For a loop with a measurable result, use the harness's goal mode (`/goal` in Claude Code): state the goal, what must not change, that the check itself stays untouched, the evidence to print each round, and a turn limit.
- Describe the goal of an output rather than a word or item limit.
- Say each thing once. When two files disagree, find out which is right before editing either.
- Leave out history, dates and incident stories; Git keeps them.
- Cut any line whose removal would change nothing. If unsure, compare a real task with and without it.

## Skills

- The description decides when a skill loads, and it costs context in every session: say what it does and when to use it, one trigger per case.
- Set `disable-model-invocation: true`, plus `policy.allow_implicit_invocation: false` in `agents/openai.yaml` for Codex, when only the user should start it.
- Say what to do when the agent was itself launched to do the job, so it does not delegate again.
- Write skills to run in every harness: when a step needs a tool only one harness has (an artifact, preview or widget tool), give the fallback for the others in the same line.
- Put long reference in a file beside `SKILL.md`, and say when to read it.
- Use no personal paths, names or data in a skill that is published.

## The shared setup

- **Global instructions:** one file, `%APPDATA%\agents\AGENTS.md`, hard-linked to each harness's own path. An editor that saves by replacing the file breaks the link without warning, so write in place and check after every edit:

  ```powershell
  fsutil hardlink list "$HOME\.agents\AGENTS.md"
  ```

  Give it a linked path outside AppData, since a packaged app can fail on one inside it.

  If a harness is missing, compare the contents first and merge any difference, then back up and relink.
- **This computer:** `%APPDATA%\agents\AGENTS.local.md`, optional, hard-linked to `~/.claude/rules/local.md`, `~/.copilot/instructions/local.instructions.md` and `~/.gemini/config/rules/local.md`. Its frontmatter makes it always active in Copilot (`applyTo`) and Antigravity (`trigger`). Codex loads only one global file, so the opening lines of `AGENTS.md` tell it to read this one; keep them.
- **Skills:** one folder, `~/.agents/skills`. Codex reads it directly; Agy reads it through an entry in `~/.gemini/config/skills.json`; Claude Code through a junction. A project's own skills go in its `.agents/skills`, which Codex and Agy read; Claude Code needs `.claude/skills` as well. Codex and Agy do not follow junctions, so the real folder goes under `.agents/skills` and Claude Code gets the junction. Never copy.
- **Mirror:** if a repository keeps a copy of these files, update it in the same task and compare hashes.

## Refresh after a release

1. Read the maker's current guidance for that exact model or harness version, and note the link and date in your report. Do not carry advice over from a sibling model.
2. Check each claim in the guidance that the release could change: model names, defaults, limits, file locations, skill discovery.
3. Propose removals as well as additions.

## Finish

Back up before replacing a file, and keep unrelated edits.
Check links, hashes, that every path and command named still exists, and that no safety rule was lost.
Report what changed and why, the size before and after, and what was not tested on a real task.
