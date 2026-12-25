# FLEET

Who does what, read when delegating. Reviewed 2026-12-25.
Effort is medium unless the table says otherwise. A skill that names its own models wins.

| Role | Model | Use for |
| --- | --- | --- |
| Lead | Opus 5.6 (Claude Code), GPT 6.3 Astra (Codex), Gemini 4 Neon high (Agy) | Plans, delegates, checks the result |
| Writer (trial) | Sonnet 5.6 | Ordinary code with clear checks; name the files it may edit |
| Builder | Astra; Opus when Codex is short | Hard, coupled, visual or speed work; one session kept to the end for visual work |
| Review | Claude or Gemini work: Astra. Astra work: Opus. Claude work when Codex is short: Neon | Finds defects, then fixes the ones the lead confirmed |
| Bug hunt | Neon; Astra when speed is the goal | Long hunts against a benchmark |
| Helper | Haiku 5.5 | Tiny edits with an obvious check |
| Research | Haiku, GPT 6 Luna xhigh, Gemini Helium; Neon when they are too shallow | Search, reading, web; the `scout` skill runs all three small ones |
| Decision | Gemini Decision 2 (`reckon` skill); Helper for private text | Many small sort, label or score choices |
| Council | `high-council` skill, only when I name it | Decisions that are hard to reverse |
| Image | Codex or Agy image tool | Pictures, saved into the project |

Not used: Sonnet 5.5, Opus 5.5, Fable 5.2, GPT 6.2 Sol, GPT 6.2 Astra, GPT 6.1 Terra, Gemini 4 Hydrogen. Carbon only in the council. Never Gemini 4 Argon.

## Rules

1. Try the cheapest thing that is right: a script, then a small model, then the lead, then me.
2. If medium misses, use high or xhigh, then a stronger model. No low, minimal, max or ultra.
3. Nobody reviews their own work. The lead checks tiny edits itself and sends finished batches for review.
4. Fix right after the review, in the reviewer's session, while its cache is warm: Agy 15 minutes, Codex 30, Claude Code 60. Later, start a new run.
5. If more than one model fits, choose with the `ration` skill.
6. Ask for short answers: `path:line  reason` from explorers, conclusions with URLs from researchers.
7. Compact before changing a session's model.
8. Change one role at a time, and judge it on real tasks. Writer trial: count the confirmed defects in its first three.
