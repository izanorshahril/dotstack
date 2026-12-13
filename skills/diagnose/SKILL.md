---
name: diagnose
description: Find the root cause of a bug, failure, hang or slowdown by reproducing it first. Use when the user reports something broken, wrong, flaky or slow, or asks to debug or diagnose it.
---

# Diagnose

Reproduce, narrow, explain, then fix.
If the cause is obvious and a test proves it, go straight to step 4.

Redact secrets and private data from every command, log and capture you show; write `<redacted>`.

## 1. Get a failing check

Find one command that shows the user's exact symptom and will pass once it is fixed.
Reading code to find that command is fine; settle on no cause before it fails.

Pick the cheapest that reaches the bug: a test, a CLI run compared with known-good output, a request to a running server, a headless browser script, a replayed capture, or old and new versions on the same input.

- Make it fast and repeatable: fix the time, seed and data, and cut unrelated setup.
- Flaky: loop it, add load or narrow the timing until it fails often enough to measure.
- Slow: measure a baseline several times and report the median and range.
- Appeared between two versions: `git bisect run` with the check.

If you cannot reproduce it, say what you tried and ask for the one thing that would help most: access, a redacted capture, or permission to add logging.
Anything you say about the cause until then is a guess, and is labelled as one.

For a machine fault (a crash, hang or driver problem), the event logs and dumps stand in for the failing check; stay read-only until the user approves a change.

## 2. Narrow it

Cut input, configuration and steps while the check still fails.
What is left is the search area, and later the regression test.

## 3. Find the cause

List the plausible causes, most likely first, each with a prediction that could prove it wrong.
Test one at a time, changing one thing per run.
Prefer a debugger or a targeted log where two causes would differ, and tag temporary logs with one unique prefix.

The cause is found when it explains every symptom and you can turn the failure on and off with it.

## 4. Fix and prove

1. Turn the narrowed case into a test at the level where the bug really happens, and watch it fail.
2. Fix the cause, not the symptom, and look for the same mistake elsewhere.
3. Watch the test pass, then rerun the original check and the suite around it.
4. Remove temporary logs and scaffolding; search for the prefix.

If no test can reach the bug, say so: that is a finding about the design.

Report the cause, the evidence, the fix, what you ran, and anything still unexplained.
