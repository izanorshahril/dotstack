# FLEET

Model and effort per role, read when delegating. Reviewed 2026-12-15.

| Role | Model and effort | Use for |
| --- | --- | --- |
| Lead | Opus 5.5 medium, high when needed | Plans, delegates, edits, judges results |
| Escalation | Fable 5.2 medium | Where Opus high falls short; prefer over Opus xhigh |
| Council | `high-council` skill, or `xhigh-council` only when the user names it | Hard-to-reverse decisions |
| Worker | Opus 5.5 medium; GPT 6.2 Sol medium (`gpt-6.2-sol`) or Gemini 4 Neon medium (`gemini-4-neon-medium`) for well-scoped parallel tasks | Implementation with its own pass/fail check |
| Review | GPT 6.2 Sol high, xhigh if risky; Gemini 4 Neon high (`gemini-4-neon-high`) second, its claims checked against source | Fresh-context review of work it did not write |
| Exploration and research | The `scout` skill's seats (Haiku 5.5, GPT 6 Luna, Gemini 4 Hydrogen), one alone for a single lookup; Hydrogen high at most | Search, summaries, web research |
| Image | Codex or Agy built-in image tool, no API key; have Agy copy output into the project | Image generation; build video and audio with code through a skill |

Only when needed: GPT 6.3 Astra (`gpt-6.3-astra`) as an extra reviewer or worker, such as when a council score does not move after Sol's fixes.
Unassigned: Gemini 4 Carbon (xhigh council only), GPT 6.1 Terra, Sonnet 5.5. Retired: GPT 6.2 Astra. Never use Gemini 4 Argon.

## Rules

- A skill that names its own models overrides this file.
- Use only medium, high and xhigh effort: lower and higher levels give inconsistent results, sometimes below high or xhigh.
- Raise effort before changing model; past high, try the next model up at lower effort.
- Keep edits and judgment on the lead; give cheaper models work whose errors are cheap to spot.
- Ask explorers for `path:line  reason` rows only, and researchers for conclusions with URLs, not dumps.
- Run automatic checks cheap first; re-run only failures higher.
- Compact before switching a session's model; the prompt cache belongs to the model that wrote it.
- Re-review when a model ships a successor, a role disappoints, or prices change; change one role at a time and compare on real tasks.
