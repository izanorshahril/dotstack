---
name: code-review
description: Review a change for real defects, against what was asked and the repo's own rules. Use when the user asks to review a branch, commit, PR, diff or uncommitted work, or says "review, then commit".
---

# Code review

Find what is wrong with a change before it lands.
A review reports; it edits or commits only when the user asked for that too.
To review and fix in one go, use the `remedy` skill if it is installed.

## Who reviews

- **You were launched as the reviewer** (a brief, a subagent, a delegated run): review the diff yourself, start no other agents, and answer in the format the brief asks for.
- **You wrote the change:** get one reviewer with fresh context, with the model and effort from the Review role in `%APPDATA%\agents\FLEET.md`. If none can run, review it yourself and say so.
- **Anything else:** review it yourself.

| Mode | When | Reviewers |
| --- | --- | --- |
| Quick (default) | Most changes, "review, then commit" | One, covering all the questions below |
| Full | The user asks for it, or the change touches security, data loss, a file format or a public interface | Two in separate contexts: one for what was asked (question 1), one for damage and fit (2 and 3), reported separately so one cannot hide the other |

## 1. Fix the scope

Use the range the user named.
Otherwise review uncommitted work if there is any (staged, unstaged and untracked files), else the branch since its merge-base with the default branch.
Confirm that the range resolves and the diff is not empty, and state the exact diff command in the report.

## 2. Find the yardsticks

- **What was asked:** the user's request, the spec, plan or task file it names, or the issue in the commit message. With none, say "no spec found" and judge against the commit messages.
- **The repo's rules:** `AGENTS.md`, `CLAUDE.md` and any contributing or standards file. Skip what a linter, formatter or type checker already enforces.

## 3. Review

Read enough of the surrounding code to judge each hunk; a diff alone hides broken callers.

1. **Does it do what was asked?** Missing or partial requirements, behaviour nobody asked for, and logic that looks done but is wrong: edge cases, errors, concurrency, stale state, callers not updated.
2. **What can it damage or expose?** For every file, process, request and shared state the change touches: what it can overwrite, leak or leave running, including when it fails or times out. A spec that is silent on this does not make it acceptable.
3. **Does it fit the repo?** Broken documented rules, duplicated logic, needless abstraction, tests that cannot fail.

Try to disprove each finding before reporting it: trace the path, or run a test or small reproduction when that is cheap.
Label it `confirmed` (you ran it or traced it fully) or `plausible` (say what would settle it).
A reviewer you launched reports a finding as confirmed only with a reproduction or a source line; treat the rest as plausible until you check it.
Drop findings that are only taste.

## 4. Report

Order by severity, and report every finding that survives:

`path:line` - what is wrong, the input or state that triggers it, what happens and how much it matters, the smallest fix, and a test that would fail without it.

Then rate the risk of landing the change as it is now, from what you saw rather than from the author's claims:

| Risk | Low | Medium | High |
| --- | --- | --- | --- |
| Could go wrong (worst realistic result) | small annoyance | something fails and gets noticed | lost data, a security hole, or wrong results nobody notices |
| Hard to undo | revert and done | an extra step, such as restoring settings | data rewritten, published or sent out |
| Not proven | you saw it work for real | only tests passed | nothing shows it works |
| Private data and access | none touched | saved data or settings | sign-ins, keys, payments or personal data |
| Changes for users | none, or only a fix | something new they can choose | what they already use behaves differently |
| New parts | edits familiar code | new code beside the old | a new system or dependency |

Show only the rows that are Medium, High or "Not checked", worst first, each with its reason in a few words, and say that the rest is low.
Write "Not checked" instead of guessing Low. Give no total: one High can matter more than five Lows.

End with a verdict (ready, ready after fixes, or not ready), what you ran, and what you did not check.
Leave out lists of what passed.
If nothing is wrong, say so plainly.

## Review, then commit

When the user asked for both, fix the confirmed findings, add the tests they name, rerun the checks that cover them, then commit.
A second round reviews only what the fixes changed, looks for the same bug elsewhere in the change, and checks that each original symptom is gone.
Stop and ask if a fix would change behaviour the user chose or grow the scope.
If a third round of review and fixes still finds real defects, stop fixing and report: the approach likely needs rethinking.
