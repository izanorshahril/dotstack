# FLEET

Model and effort per role, read when delegating. Reviewed 2026-12-24.

| Role | Model and effort | Use for |
| --- | --- | --- |
| Lead | The strongest seat of the harness I started: Opus 5.6 medium (Claude Code), GPT 6.3 Astra medium (Codex), Gemini 4 Neon high (Agy) | Plans, builds, judges results; delegates only when it pays |
| Builder | GPT 6.3 Astra medium; Opus 5.6 medium when Codex is short | Implementation with its own pass/fail check. For creative or visual builds, one persistent builder that runs and sees its output, resumed across rounds, not many cold workers |
| Review | A provider that did not write the work: Astra medium for Claude or Gemini work, Opus 5.6 medium for Astra work; Neon medium as a second reader | Normal reviews, all at medium, in a fresh context; findings reproduced or tied to a source line. The `remedy` skill reviews and fixes in one go |
| Long hunt | Gemini 4 Neon medium | Performance or bug hunts against a benchmark |
| Helper | Haiku 5.5 medium, briefed and checked by the lead | Small edits with an obvious check, well under 100k tokens; not implementation |
| Exploration and research | The `scout` skill's seats (Haiku 5.5 medium to xhigh, GPT 6 Luna xhigh, Gemini Helium medium, high when a miss would be costly), one alone for a single lookup; Neon medium when that is too shallow | Search, summaries, web research |
| Decision | Gemini Decision 2 through the `reckon` skill; Helper for private text | Many small closed judgements: sort, label, route, score. Public text only on the free tier; never deletes or decides alone |
| Council | The `high-council` skill, only when I name it, at its own effort | Hard-to-reverse decisions |
| Image | Codex or Agy built-in image tool, no API key; have Agy copy output into the project | Image generation; build video and audio with code through a skill |

Unassigned: Sonnet 5.6 (no coding results yet), Sonnet 5.5, GPT 6.2 Sol, GPT 6.1 Terra, Gemini 4 Carbon (council only), Fable 5.2 (until it is on my plan).
Retired: Opus 5.5, GPT 6.2 Astra, Gemini 4 Hydrogen. Never use Gemini 4 Argon.

## Rules

- A skill that names its own models overrides this file.
- Medium is the default. Use high or xhigh when medium missed something, then try the next model up at lower effort. Leave low, minimal, max and ultra out.
- Keep judgment and final edits on the lead; give smaller models work whose errors are cheap to spot, in small steps with an example.
- Ask explorers for `path:line  reason` rows only, and researchers for conclusions with URLs, not dumps.
- Compare tokens and plan percent per finished task, not per call.
- Code before agents: when a script can collect, filter, split or check the work for fewer tokens, the lead writes and runs it first, then sends workers only what is left, as a file. Never send a worker to do what a loop can.
- Decide with the cheapest judge that is right: code, then a decision model, then a helper, then the lead, then me. Test the judge on about 20 answers you already know, and pass on only what it is unsure about.
- Fix straight after the review: resume the reviewer to fix the confirmed findings while its prompt cache is warm (about 15 minutes for Agy, 30 for Codex, 60 for Claude Code); after that, start a new run.
- When more than one provider could do a piece of work, the lead decides with the `ration` skill: fit first, then warm context, then the plan with more usage to spare, with the reason in one line.
- Run automatic checks cheap first; re-run only failures higher.
- Compact before switching a session's model; the prompt cache belongs to the model that wrote it.
- Re-review when a model ships a successor, a role disappoints, or prices change; change one role at a time and compare on real tasks.
