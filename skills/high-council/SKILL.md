---
name: high-council
description: Costly. Convenes three strong models from three providers for review or advice in rounds. Use only when the user invokes it, says "council" or "high council", or explicitly asks for a multi-model, cross-provider or round-robin review or advice. Never use it on your own initiative or for a plain review, a second opinion or a check before finishing.
---

# High council

Three **seats**, one model per provider, each in a fresh context at high reasoning effort.
You are the lead: you brief the seats, check their findings against the source, and decide.

## Seats

| Provider | Default seat |
| --- | --- |
| Anthropic | Claude Opus |
| OpenAI | GPT Sol |
| Google | Gemini Neon |

Seats named by the user, or in the project's or user's agent instructions, replace these.
Use the latest version of each default the harness offers.
If a seat's model is unavailable or out of quota, use that provider's next strongest model; if a provider is unreachable, run without it.
Report every substitution or missing seat.

## Prepare

- Before a review, fix known issues, address open PR comments and run the checks, so the seats see the current work. Skip code the user plans to replace.
- Write one shared brief: the question, the user's own ideas and constraints, the files or diff in scope, and the answer format: findings ranked by severity with `path:line` evidence, a verdict per user idea (agree, adjust or reject), and alternatives.
- Never tell a seat the target score or show it earlier scores or reviews.
- For reviews, add the rubric: hunt real defects and verify each one; skip nitpicks; say what would raise the score; 10 means nothing worth improving. End with the exact line `Score: N/10`.
- For UI work, state goals a seat can check, name the states to cover (empty, loading, error, a long list), and ask for judgement from running screenshots, not only the code.

## Run

- Launch all seats in parallel with the harness's subagent tools or each provider's CLI, with the model and effort set explicitly. A fork that inherits the session's model is not a seat.
- Seats are read-only. Their builds and test output go outside the checkout, and you make no edits while a seat reads it.
- Save each answer in full. A review without a score line is asked once to restate it; after that, record `no score`.
- Check each answer against the source as it arrives instead of waiting for all three.

## Report

- The verified findings, each with the seats that raised it; rejected findings with the reason.
- Disagreements between seats, with your verdict and evidence.
- A verdict table for the user's ideas, and next steps that ship on their own.

## Rounds (reviews only)

- A round is one fresh pass by every seat. Fixes you agree with lead to a new round; never rerun a round without a change.
- A round passes when its **lowest** score reaches the target (9 unless the user sets one).
- Stop after 3 rounds unless the user sets another limit, then ask: keep fixing, lower the target, or accept.
- Hold the scope: list new ideas outside the original question as follow-ups.
- Record scores per round in the PR description, or in the final reply when there is no PR:

```markdown
## Council review

Rounds: 2

| Seat | Round 1 | Round 2 |
| --- | --- | --- |
| Claude Opus | 7/10 | 9/10 |
| GPT Sol | 8/10 | 10/10 |
| Gemini Neon | 7/10 | 9/10 |
```
