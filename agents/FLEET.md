# FLEET

Model and effort per role, read when delegating. Reviewed 2026-12-20.

| Role | Model and effort | Use for |
| --- | --- | --- |
| Lead | Opus 5.5 medium | Plans, delegates, edits, judges results |
| Council | `high-council` skill, or `xhigh-council` only when the user names it | Hard-to-reverse decisions |
| Worker | Opus 5.5 medium; GPT 6.3 Astra medium or Gemini 4 Neon medium for well-scoped parallel tasks | Implementation with its own pass/fail check; Neon also for long performance hunts against a benchmark. For creative or visual builds, one persistent Astra builder that can run and see its output, resumed across rounds, rather than many cold workers |
| Review | GPT 6.3 Astra medium; Gemini 4 Neon high second, claims checked against source | Fresh-context review of work it did not write; findings reproduced or tied to a source line, at most three fix rounds |
| Helper | Haiku 5.5 medium, briefed and checked by the lead | Small edits with an obvious check that fit well under 100k tokens, such as a board update or an HTML visual; not implementation, where it leaves errors and runs slower than the lead alone |
| Exploration and research | The `scout` skill's seats (Haiku 5.5, GPT 6 Luna, Gemini Helium), one alone for a single lookup; Helium at medium only, since Neon medium does better than Helium high, so step up to Neon rather than raise Helium's effort | Search, summaries, web research |
| Image | Codex or Agy built-in image tool, no API key; have Agy copy output into the project | Image generation; build video and audio with code through a skill |

Until the Claude weekly reset on 22 Dec: start no Claude subagents, Haiku included; Claude seats go to Codex or Agy.
Trial from 2026-12-19: GPT 6.3 Astra takes GPT 6.2 Sol's worker and review seats, to compare the two on real tasks.
Unassigned: Gemini 4 Carbon (xhigh council only), GPT 6.1 Terra, GPT 6.2 Sol (during the trial), Sonnet 5.5, Fable 5.2 (until it is available to all users; then restore an escalation role). Retired: GPT 6.2 Astra, Gemini 4 Hydrogen (replaced by Helium). Never use Gemini 4 Argon.

## Rules

- A skill that names its own models overrides this file.
- Use only medium, high and xhigh effort: lower and higher levels give inconsistent results, sometimes below high or xhigh.
- Raise effort before changing model; past high, try the next model up at lower effort.
- Keep edits and judgment on the lead; give cheaper models work whose errors are cheap to spot.
- Ask explorers for `path:line  reason` rows only, and researchers for conclusions with URLs, not dumps.
- A smaller model is not always cheaper: compare tokens per task. For many small items, have the lead write a script rather than call a model per item.
- Run automatic checks cheap first; re-run only failures higher.
- Compact before switching a session's model; the prompt cache belongs to the model that wrote it.
- Re-review when a model ships a successor, a role disappoints, or prices change; change one role at a time and compare on real tasks.
