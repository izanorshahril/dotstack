# Windows agent tools

Use these helpers for Windows command/cache failures, large local reads or searches, and skill installs or repairs.
They use the installed Bun 1.4.2 and ripgrep; no dependencies or remote downloads are needed.
They do not install skills, run skill scripts, change PATH, or read credentials.

## Execution

Codex's root `allow_login_shell = false` makes omitted login options profile-free and rejects explicit login shells.
Start a new Codex chat after changing that setting; this does not modify interactive PowerShell profiles.
Other harnesses should use `pwsh -NoProfile -NonInteractive -File` for Windows scripts.
Keep multiline work in script files to avoid nested shell quoting.

```powershell
bun <skill-dir>/agent-tools.ts doctor --cwd <project>
bun <skill-dir>/agent-tools.ts run --cwd <project> --file scripts/test.ps1 --timeout 120
```

The doctor separates missing tools, Store aliases, unavailable executables and timeouts, and verifies an offline uv/Python invocation.
It probes pwsh, rg, Bun, uv, Cargo and Python; it does not prove every compiler or SDK is installed.
The `run` command accepts a PowerShell script and literal arguments after `--`, captures bounded stdout/stderr, and returns failure when its child fails or times out.
Both commands set `UV_CACHE_DIR`, `GOCACHE`, and UTF-8 Python output only in child processes.
Caches live under the selected workspace's `.scratch/agent-tools`; respect that project's ignore and retention rules.
These cache overrides do not bypass workspace dependency resolution or change a project's lockfile.
Real ACL/sandbox failures still require approved execution; do not reinstall a tool merely because access failed.

## Bounded exploration

Discover filenames, then search the selected files or read a known section.
The default read is 50 lines with 8,000 content characters; `--start`, `--limit` and `--chars` can narrow or explicitly broaden it.
Search keeps at most 8,000 bytes per stdout/stderr stream, reports total bytes and truncation, and has a 15-second deadline.
Each matched line is limited to 240 columns.
Reads stream the source and reject individual lines exceeding 1 MiB.
Searches respect Git ignores and exclude dependencies, generated data, archived references, transcripts and scratch folders.
To inspect an excluded corpus deliberately, select that corpus as the root; exclusions apply to its descendants.

```powershell
bun <skill-dir>/agent-tools.ts search --cwd <project> --files --glob '*.ts' --chars 2000
bun <skill-dir>/agent-tools.ts search --cwd <project> --pattern 'ingest' --glob 'src/**/*.ts'
bun <skill-dir>/agent-tools.ts read --file <project>/docs/STATUS.md --start 1 --limit 35
```

JSON output reports incomplete coverage; a truncated search is not proof of absence.
Ripgrep exit 1 means no matches and is returned as a successful search with `exitCode: 1`; regex or access errors fail the command.
`--out` saves the full structured report before terminal summarization, but child stdout/stderr remain bounded within that report.
It does not retain discarded raw child output.
Write full proof directly to a task-local artifact when it is needed.

## Skill install validation

Validate only the provider and roots affected by an installation or repair.
Select active plugin/extension roots explicitly; do not scan an entire plugin cache because it contains inactive versions and namespaces.
Multiple `--root` arguments allow a discovery-collision check for that provider.
No file or skill is executed or modified by validation.

```powershell
bun <skill-dir>/agent-tools.ts skills --provider codex --root $HOME/.agents/skills --root $HOME/.codex/skills
bun <skill-dir>/agent-tools.ts skills --provider claude --root $HOME/.claude/skills
bun <skill-dir>/agent-tools.ts skills --provider gemini --root $HOME/.agents/skills --root $HOME/.gemini/skills
bun <skill-dir>/agent-tools.ts skills --provider opencode --root $HOME/.agents/skills --root $HOME/.claude/skills --root $HOME/.config/opencode/skills
```

All providers check UTF-8, nonempty/non-NUL content, valid YAML when present, an instruction body, hashes and duplicate discovery names.
Unknown extension fields are accepted rather than rejected by an obsolete generic whitelist.
Codex requires name/description and checks `agents/openai.yaml` syntax and invocation-policy type when present.
Gemini requires name/description and warns when the name differs from its folder.
Claude accepts body-only skills and inferred name/description, with warnings rather than false schema errors.
OpenCode uses the documented V1 contract, matching installed 1.18.32: kebab-case name matching its folder, a description up to 1,024 characters, and string-to-string metadata.
OpenCode V2 has different rules; update the provider validator against its documentation before using it for a V2 installation.
Duplicate names warn because provider precedence or a plugin namespace may make an override intentional.
Symlinks are deduplicated by real path when accessible; sandbox-denied canonicalization falls back to lexical paths, which can produce extra duplicate warnings.
Native ripgrep handles discovery because Bun directory enumeration itself can fail inside the Windows sandbox.
Missing/inaccessible roots, scan errors and scans above 2,000 skills fail rather than silently claiming complete coverage.
Per-file reads are limited to 1 MiB; terminal findings default to 50 and report omitted findings.

`--out report.json` retains each path and SHA-256 for an install/repair baseline.
To check expected bytes later, supply `--manifest baseline.json`, a JSON object mapping absolute SKILL.md paths to their SHA-256 hashes.
Every baseline entry must be scanned; missing or changed files fail.
Hash agreement proves byte preservation, not provenance, safe behavior or live provider discovery.
For an install, retain a trusted pre-install/plugin baseline, target only the requested providers, validate afterward, and check discovery in that harness.

Exit codes are 0 for a successful check, 1 for detected failures, and 2 for invalid helper arguments or an infrastructure exception.
Provider extensions/plugins and repository-local skills are covered only when their roots are supplied.

## Local verification

```powershell
cd <dotstack>
bun test skills/windows-agent-tools/agent-tools.test.ts
```

Provider contracts were checked on 2026-10-05 against [Codex configuration](https://learn.chatgpt.com/docs/config-file/config-reference), [Codex skills](https://learn.chatgpt.com/docs/build-skills), [Claude skills](https://code.claude.com/docs/en/skills), [Gemini skills](https://geminicli.com/docs/cli/creating-skills/) and [OpenCode V1 skills](https://opencode.ai/docs/skills/).
YAML uses [Bun's native parser](https://bun.sh/docs/runtime/yaml).
