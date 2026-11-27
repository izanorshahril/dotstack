---
name: release
description: Commit, push and publish a GitHub Release for a project that releases from main - semver bump, tag, build, release notes and downloadable build assets, as a preview or a full release. GitHub Releases only, not deploys or package registry uploads. Use only when the user asks to release, cut a version or publish a build; never on your own initiative.
disable-model-invocation: true
---

# Release

The tag is the source of truth for the version.
Every version file, build and release note follows from it, and a pushed tag is never moved or reused.

Inputs, asked once if not given:

| Input | Values | Default |
| --- | --- | --- |
| Bump | `major`, `minor`, `patch`, or an exact version | From the commits since the last tag |
| Kind | `preview` or `full` | `full` |
| Review | Ask for an outside review before tagging, or skip | Skip |

Run commands in `pwsh -NoProfile`.
After every native command, check `$LASTEXITCODE` and stop on a non-zero value; report the command and its output.

## 1. Preflight

Stop and report on any failure.
Preflight only reads: it may open release scripts and CI workflows, but it never runs anything that tags, pushes or publishes.

- On `main`, after `git fetch --tags origin`, and not behind `origin/main`.
- Working tree clean except for the changes this release is meant to commit; list those and confirm them.
- `gh auth status` succeeds.
- Resolve the repository from `origin` and pass it to every `gh` call:

```powershell
$repo = gh repo view (git remote get-url origin) --json nameWithOwner -q .nameWithOwner
```

- Look for existing release automation: a workflow triggered by tags, a release script, or a changelog generator.
  If one exists, say which steps it owns and drive it instead of repeating them here.
  Running a project script or workflow that tags, pushes or publishes needs the user's explicit approval first.

## 2. Find the tags

Use the repo's existing tag prefix; `v` is only the default.
Consider only tags that match the semver pattern, so stray tags do not count:

```powershell
$tags = git -c versionsort.suffix=-rc. tag -l "v*" --sort=-v:refname | Where-Object { $_ -match '^v\d+\.\d+\.\d+(-rc\.\d+)?$' }
$lastTag = $tags | Select-Object -First 1
$lastFull = $tags | Where-Object { $_ -notmatch '-rc\.' } | Select-Object -First 1
```

- If there are no matching tags, this is the first release: propose `0.1.0` (or the version already in the version files), and take notes from the whole history.
- Check that the version files (for example `package.json`, `Cargo.toml`, `pyproject.toml`, `*.csproj`, a version constant) agree with `$lastTag`; report any mismatch before going on.

## 3. Choose the version

- Read the commits since the last full release:

```powershell
git log "${lastFull}..HEAD" --oneline
```

- On a first release `$lastFull` is empty; use `git log --oneline` instead.
- Breaking changes bump major, new features bump minor, fixes alone bump patch; before 1.0.0, breaking changes bump minor.
- A preview gets a semver pre-release suffix `X.Y.Z-rc.N`.
  Number from `rc.1`, one above the highest of `git tag -l "vX.Y.Z-rc.*"`.
- Bumping an rc means a new `rc.N+1` of the same `X.Y.Z` for new commits; the version number itself does not change.
- Promoting an rc means a full release `X.Y.Z` with no suffix, tagged on the commit being shipped, with notes since `$lastFull`; the rc tags stay as they are.
- Confirm the target tag does not exist locally or on the remote (`git ls-remote --tags origin`); if it does, stop.

## 4. Bump the version

- Update every version file to the new version and refresh the lockfile with the project's own tool.
- Never edit `CHANGELOG.md` by hand.
  If the project has a changelog generator, run it; otherwise leave the file alone.

## 5. Optional review

If the user asked for one, send the diff since `$lastFull`, including the version bump, to a reviewer from another provider with read-only access.
Codex through harness-seer is one way; any external-agent runner the harness offers will do.
Fix or answer each verified finding before going on; report findings you chose not to act on.
If no such reviewer is available, say so and continue only on the user's yes.

## 6. Commit and tag locally

Commit the version bump and any review fixes first, then tag that commit.
Stage files by name; the names below are examples:

```powershell
$version = "X.Y.Z"
$tag = "v$version"
git add -- package.json package-lock.json
git commit -m "Release $tag"
git tag -a $tag -m $tag
```

If no file changed, skip the commit and tag `HEAD`.
If review fixes land after tagging, delete the local tag (`git tag -d $tag`), commit the fixes, tag again and rebuild; this is safe only while the tag is unpushed.

## 7. Build and test the tagged commit

- Check `git status --porcelain` is empty; never build from a dirty tree.
- Check `git rev-parse HEAD` equals `git rev-parse "$tag^{commit}"`.
- Run the project's build and tests with its own runner.
  A failing build or test stops the release; delete the local tag and report.
- Collect the assets to upload: installers, archives or binaries from the build output, named with the version and platform.
  Add a `SHA256SUMS.txt` with one hash per asset.

## 8. Confirm

Show one summary and wait for a yes, because the next steps publish:

- Version, tag, kind (preview or full), and the tagged commit.
- Files committed.
- Release notes draft.
- Assets with sizes.

## 9. Push

```powershell
git push origin main
git push origin $tag
```

Then check the remote tag points at the release commit, since `--verify-tag` only checks that the tag exists:

```powershell
$remote = (git ls-remote --tags origin "refs/tags/$tag^{}") -split '\s+' | Select-Object -First 1
$remote -eq (git rev-parse "$tag^{commit}")
```

## 10. Publish the release

Write the notes to a temporary file: a short summary, then grouped changes (features, fixes, breaking changes with upgrade steps), each pointing to commits or PRs.
The notes live in the release body, not in the repo.

```powershell
$notesFile = Join-Path $env:TEMP "release-notes-$tag.md"
$assets = @(Get-ChildItem dist -File | ForEach-Object FullName)
gh release create $tag --repo $repo --verify-tag --title $tag --notes-file $notesFile @assets
```

Add `--prerelease` for a preview, and `--latest` only for a full release.
If a tag-triggered workflow builds the assets, wait for it instead, then check that it attached them.

## 11. Verify and report

- Run `gh release view $tag --repo $repo --json url,isPrerelease,assets` and compare the asset list and sizes with step 7.
- Report the release URL, tag, kind, assets and the commands to download them remotely:

```powershell
$folder = Join-Path $HOME "Downloads\$tag"
gh release download $tag --repo $repo --dir $folder
```

- If any step after the tag push failed, report exactly what is published and what is not; do not delete or re-tag without the user's yes.
