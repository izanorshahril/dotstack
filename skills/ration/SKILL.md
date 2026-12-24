---
name: ration
description: Decide which provider or agent does which piece of work by the plan usage each has left, and say why. Use before handing out fixes, builds or parallel work to more than one possible provider, or when the user asks who should do it or who has usage to spare.
---

# Ration

Give each piece of work to the agent that can do it well and has the usage to spare.
You, the coordinator, decide and give the reason; do not pass the choice to a worker.

## 1. Read what is left

Once per task, not per piece:

```text
python -I <skill-dir>/ration.py [--claude WEEKLY_USED% WEEKLY_RESET_ISO [5H_USED%]]
```

It spends nothing and takes a few seconds.
Codex and Agy are read directly. Claude's figures come from the harness's own usage tool or card; leave the option out when you cannot see them, and say so.

Rows come best first. `spare` is the weekly percent left minus the percent of the week still to go: above 0 the plan outlasts its week, below 0 it runs out early.
`ok: false` means the 5-hour window or the week is nearly empty: give that plan nothing new until it resets.

## 2. Choose

Go down this list and stop at the first rule that settles it:

1. **Fit.** Only agents whose role in `%APPDATA%\agents\FLEET.md` covers the work. Usage never moves work to a model that is likely to get it wrong, and nobody checks their own work.
2. **Not `ok`** is out.
3. **Warm context.** An agent that has just read the code, with its prompt cache still warm, keeps its own piece: starting someone new costs more. Move it only when its plan is short and another has clearly more.
4. **More to spare.** When two fit equally, the higher `spare` takes it. Within about 10 points call it even, and take the one with fewer pieces so far.
5. **You**, when the piece is a few lines, or no other plan is `ok`.

Then group the pieces: everything in one file goes to one agent, and a single small piece joins a neighbour's batch unless it would need its own context.

## 3. Say why

One line per agent before starting, for example:

```text
Agy: findings 1, 3 (its own) and 2 (both found it; +31 to spare against -7)
Codex: finding 4 (its own, still warm)
```

Go ahead without asking, unless the choice drains a plan the user is saving or needs a model they have not approved.
