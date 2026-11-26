---
name: windows-agent-tools
description: Use on Windows when a command, tool or cache fails (before declaring a tool missing), when reading or searching large local files or corpora, after installing or repairing skills, or before destructive PowerShell, PATH or machine-cleanup changes.
---

# Windows agent tools

`agent-tools.ts` sits beside this file, in what the commands call `<skill-dir>`, and runs with the installed Bun; it needs no downloads.
Full reference: `agents/WINDOWS-TOOLS.md` in the dotstack repository.

## Tool or cache failures

Run the doctor before reinstalling or declaring a tool missing:

```powershell
bun <skill-dir>/agent-tools.ts doctor --cwd <project>
```

It separates missing tools, Store aliases, unavailable executables and timeouts.
Run multiline work as a script file with bounded output instead of nested shell quoting:

```powershell
bun <skill-dir>/agent-tools.ts run --cwd <project> --file <script.ps1> --timeout 120
```

Real ACL or sandbox failures need approved execution; do not reinstall a tool because access failed.

## Large reads and searches

Discover filenames first, then search the chosen files or read a known section.
Defaults are 50 lines and 8,000 characters; report truncation, since a truncated search is not proof of absence.

```powershell
bun <skill-dir>/agent-tools.ts search --cwd <root> --files --glob '*.ts'
bun <skill-dir>/agent-tools.ts search --cwd <root> --pattern '<regex>' --glob 'src/**/*.ts'
bun <skill-dir>/agent-tools.ts read --file <path> --start 1 --limit 50
```

Searches skip dependencies, generated data, transcripts and scratch folders; select a corpus as the root to search it deliberately.

## After skill installs or repairs

Validate only the provider and roots you changed:

```powershell
bun <skill-dir>/agent-tools.ts skills --provider <codex|claude|gemini|opencode> --root <skills-root>
```

Then confirm the harness itself discovers the skill.

## Destructive PowerShell and PATH changes

- Set `$ErrorActionPreference = 'Stop'` and fail closed.
- Compare Windows paths literally; when regex is needed, use `[regex]::Escape()` and test it before mutating anything.
- Before persisting a PATH change, snapshot the old value and check the candidate is non-empty and keeps required roots; afterwards read it back and verify command resolution.
