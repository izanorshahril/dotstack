# FLEET

Model and effort per role, read when delegating.
Reviewed 2026-11-13.

## Roles

| Role | Model and effort | Use for |
| --- | --- | --- |
| Lead | Opus 5.5 medium, high when medium falls short | Daily driver: plans, delegates, edits, judges what comes back |
| Long or wide lead | Fable 5.2 high | Unattended multi-hour runs, many sessions or subagents, migrations, major refactors, architecture |
| Escalation | Fable 5.2 medium | Work where Opus at high falls short; prefer it over Opus xhigh or max |
| Council | `high-council` skill; its seats live there | Hard-to-reverse decisions; ask each for objections and alternatives |
| Xhigh council | `xhigh-council` skill, only when the user names it; its seats live there | The costliest decisions, where high-council is not enough |
| Worker | Opus 5.5 medium; Sonnet 5.5 medium for well-scoped parallel tasks | Delegated implementation with its own pass/fail check |
| Review | GPT 6.1 Sol high, xhigh for risky changes, medium as a pair partner; Gemini 4 Neon high (Agy id `gemini-4-neon-high`) as a second, cross-provider reviewer | Fresh-context review of a change it did not write |
| Exploration | Haiku 5.5 medium, high at most; Sonnet 5.5 medium past that | File search, log reading, summaries |
| Research | Gemini 4 Hydrogen high; GPT 6 Luna xhigh (Codex id `gpt-6-luna`) | Web research and large-context reading (Hydrogen has 1M context) |

## Media generation

| Media | Route |
| --- | --- |
| Image | Ask Codex (GPT) or Agy (Gemini) to generate it with its built-in image tool; no API key needed. Agy saves into its own folder, so ask it to copy the file into the project. |

Video and audio have no route here; build them with code (HTML and motion rendered to video, synthesized audio) through a skill.

## Rules

- A skill that names its own models, such as the council skills, overrides this file.
- Raise effort before changing model; past high, try the next model up at a lower effort.
- Keep edits and judgment calls on the lead; give cheaper models work whose errors are cheap to spot.
- Ask explorers and researchers for conclusions with paths and URLs, not file dumps.
- Where a check is automatic, run cheap first and re-run only the failures higher.
- Compact before switching a session's model; the prompt cache belongs to the model that wrote it.

## Maintenance

Re-review when a listed model ships a successor, a role keeps disappointing, or prices change.
Change one role at a time and compare on real tasks with outcome checks before keeping it.

Sources:

- Anthropic, "Which Claude model should you build with?", 2026-11-09: https://claude.dev/blog/which-claude-model-should-you-build-with/
- Lydia Hallie, "Rethinking Claude Code Best Practices", AI Engineer, 2026-11-11: https://www.youtube.com/watch?v=vlfCjWuv4es
- Google AI Studio, latest models and model list (undated, current for November 2026): https://aistudio.google.com/docs/latest-model

Unverified: GPT 6.1 Sol and GPT 6 Luna roles and efforts come from usage, not OpenAI guidance.
Unverified: Gemini 4 Neon was added 2026-11-20 on the owner's request, before any comparison on real tasks.
