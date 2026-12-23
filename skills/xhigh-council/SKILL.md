---
name: xhigh-council
description: Most costly council. Convenes Claude Fable, GPT Astra and Gemini Carbon at xhigh reasoning effort for review or advice in rounds. Use only when the user invokes it by name; never on your own initiative, and never in place of high-council.
disable-model-invocation: true
---

# Xhigh council

The high council's stronger tier: three **seats**, one model per provider, each in a fresh context at xhigh reasoning effort.
It runs only when the user names it, because each round costs far more than a high-council round.

## Seats

| Provider | Seat | Effort |
| --- | --- | --- |
| Anthropic | Claude Fable | xhigh |
| OpenAI | GPT Astra | xhigh |
| Google | Gemini Carbon | xhigh |

Only seats the user names in the request replace these; model lists elsewhere, such as a fleet or role file, do not.
Use the latest version of each seat the harness offers.
Where a harness caps a seat's model below xhigh, run it at the highest effort that harness offers and report it.

## Fallback

- If a seat's model is unavailable or out of quota, use another version of the same model line first.
- If none is available, drop one tier to the provider's [high-council](../high-council/SKILL.md) seat (Claude Opus, GPT Astra or Gemini Neon), still at xhigh, or at high where xhigh is not offered.
- If that tier is missing too, run without the seat; never drop two tiers.
- Report every substitution, lowered effort and missing seat before the findings.

## Procedure

Follow high-council's Prepare, Run, Report and Rounds sections with these seats, except the pass rule: a round passes only when every seat scores at least 9 (the lowest score reaches 9), unless the user sets another target.
The 3-round limit and the early stops still apply.
In the council review table, label each seat with its model and effort, for example `Claude Fable (xhigh)`.
