---
name: architecture
description: Find where a codebase's structure makes changes hard, and design better module boundaries. Use when the user asks for an architecture review, refactoring candidates, or help shaping a module's interface.
---

# Architecture

Look for **deep modules**: a lot of behaviour behind a small interface.
The interface is everything a caller must know, including order of calls, errors, configuration and cost, not only the signatures.

## Tests to apply

- **Deletion:** if removing the module would spread its complexity over its callers, it earns its place. If the complexity would vanish, it was a pass-through.
- **Locality:** one change should touch one place. Files that always change together belong together.
- **Real seam:** add an abstraction when two things really vary behind it, such as production and a test double. One implementation is not a reason.
- **Test surface:** tests should use the same interface as callers. Needing to reach past it means the shape is wrong.

## Review a codebase

1. **Scope.** Use the area the user named. Otherwise start where change is frequent, since that is where better structure pays:

   ```sh
   git log --since="3 months ago" --name-only --format=
   ```

2. **Read** the project's `AGENTS.md`, its design docs and any recorded decisions. Reopen a settled decision only when the code shows a real cost, and say that you are doing so.
3. **Explore** by following real changes through the code. Note where understanding one thing needs many files, where logic is repeated, where modules know each other's internals, and what is hard to test.
4. **Report** the candidates worth doing, best first: files, the problem with evidence, the change in plain words, what gets easier, the cost and risk, and how sure you are. "Leave it as it is" is a valid result.

Answer in text, with a small diagram where it helps.
If the user wants a visual report, write one self-contained HTML file with inline CSS and SVG that opens offline, outside the repo.

Change no code until the user picks a candidate.

## Design a module

1. Write down what callers need, what must stay true, and what varies.
2. Sketch at least two interfaces that differ in kind, for example the smallest possible one and one shaped around the most common caller.
3. Compare them by what callers must learn, where future changes land, and how they would be tested. Recommend one, and say why.
4. Plan the move in steps that each leave the tests passing. Replace tests of the old internals with tests at the new interface rather than keeping both.
