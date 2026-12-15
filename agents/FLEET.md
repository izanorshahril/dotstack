# FLEET

Model and effort per role, read when delegating. Reviewed 2026-12-15.

| Role | Model and effort | Use for |
| --- | --- | --- |
| Lead | Opus 5.5 medium, high when needed | Plans, delegates, edits, judges results |
| Long or wide lead | Fable 5.2 high | Multi-hour runs, many agents, migrations, major refactors, architecture |
| Escalation | Fable 5.2 medium; GPT 6.3 Astra xhigh (`gpt-6.3-astra`) when Claude usage is low | Where Opus high falls short; prefer over Opus xhigh or max |
| Council | `high-council` skill, or `xhigh-council` only when the user names it | Hard-to-reverse decisions |
| Co-builder | GPT 6.3 Astra medium (`gpt-6.3-astra`), low for small well-specified tasks | A second implementer on its own files beside the lead; a quick check of the lead's diff before the full review |
| Worker | Opus 5.5 medium; Sonnet 5.5 high for well-scoped parallel tasks | Implementation with its own pass/fail check |
| Review | GPT 6.2 Sol high (`gpt-6.2-sol`), xhigh for risky changes; Gemini 4 Neon high (`gemini-4-neon-high`) as second reviewer, claims checked against source | Fresh-context review of work it did not write |
| Exploration | Haiku 5.5 medium; Sonnet 5.5 medium past that | File search, logs, summaries |
| Research | Gemini 4 Hydrogen high, xhigh for depth (1M context); GPT 6 Luna xhigh (`gpt-6-luna`) for bounded reading | Web research, large-context reading |
| Image | Codex or Agy built-in image tool, no API key; have Agy copy output into the project | Image generation; build video and audio with code through a skill |

Unassigned: Gemini 4 Carbon (xhigh council only), GPT 6.1 Terra. Retired: GPT 6.2 Astra, replaced by GPT 6.3 Astra, which scores higher on about a third of the Codex usage. Never use Gemini 4 Argon.

## Rules

- A skill that names its own models overrides this file.
- Raise effort before changing model; past high, try the next model up at lower effort.
- Keep edits and judgment on the lead; give cheaper models work whose errors are cheap to spot.
- Ask explorers for `path:line  reason` rows only, and researchers for conclusions with URLs, not dumps.
- Run automatic checks cheap first; re-run only failures higher.
- Compact before switching a session's model; the prompt cache belongs to the model that wrote it.
- Re-review when a model ships a successor, a role disappoints, or prices change; change one role at a time and compare on real tasks.

## Fixing after a review (owner, 2026-12-14)

- Each reviewer's CLI fixes its own findings: Codex with GPT Sol medium, Agy with Gemini Neon medium. The lead briefs them, then checks and commits their work.
- A finding both raised goes to whichever has no task on hand; split by files, so two fixers never edit the same file.
- Fix in a new run at medium, always, with the full findings in the brief: `path:line`, the reason and the expected behaviour.
- Resume a reviewer only to ask about its findings, never to fix, and keep its model and effort.
- The lead fixes instead when Codex or Agy usage is low and its reset is still far off.
