import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readFile, realpath, stat, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { YAML } from "bun";

const MAX_FILE = 1024 * 1024;
const EXCLUDED = [".git", "node_modules", "target", "vendor", "dist", "build", ".venv", "reference", "data", "transcripts", ".scratch"];
type Provider = "codex" | "claude" | "gemini" | "opencode";

function integer(value: string | undefined, fallback: number, max: number) {
  const number = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(number) || number < 1 || number > max) throw new Error(`Expected an integer from 1 to ${max}`);
  return number;
}

export async function capture(command: string[], cwd: string, env = process.env, cap = 4096, timeout = 15000) {
  const child = Bun.spawn(command, { cwd, env, stdin: "ignore", stdout: "pipe", stderr: "pipe", windowsHide: true });
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeout);
  async function drain(stream: ReadableStream<Uint8Array>) {
    const chunks: Uint8Array[] = [];
    let retained = 0, bytes = 0;
    for await (const chunk of stream) {
      bytes += chunk.length;
      if (retained < cap) {
        const part = chunk.slice(0, cap - retained);
        chunks.push(part); retained += part.length;
      }
    }
    return { text: Buffer.concat(chunks).toString("utf8"), bytes, truncated: bytes > cap };
  }
  try {
    const [stdout, stderr, exitCode] = await Promise.all([drain(child.stdout), drain(child.stderr), child.exited]);
    return { exitCode, timedOut, stdout, stderr };
  } finally { clearTimeout(timer); }
}

export async function cacheEnvironment(cwd: string) {
  const cache = join(cwd, ".scratch", "agent-tools");
  const paths = { UV_CACHE_DIR: join(cache, "uv"), GOCACHE: join(cache, "go") };
  for (const path of Object.values(paths)) {
    await mkdir(path, { recursive: true });
    const probe = join(path, `.probe-${randomUUID()}`);
    await writeFile(probe, "ok", { flag: "wx" });
    await unlink(probe);
  }
  return { ...process.env, ...paths, PYTHONIOENCODING: "utf-8" };
}

async function candidates(name: string) {
  const found = Bun.which(name);
  const result = found ? [found] : [];
  const discoveryIssues: { path: string; status: string }[] = [];
  if (process.platform === "win32") {
    if (name === "cargo") result.push(join(homedir(), ".cargo", "bin", "cargo.exe"));
    if (name === "python") {
      for (const root of [join(homedir(), "AppData", "Local", "Programs", "Python"), join(homedir(), "AppData", "Roaming", "uv", "python")]) {
        try { await stat(root); } catch (error: any) {
          if (error.code !== "ENOENT") discoveryIssues.push({path:root,status:"discovery_unavailable"});
          continue;
        }
        const rg = Bun.which("rg");
        if (rg) {
          const scan = await capture([rg,"--files","--hidden","--no-ignore","-g","python.exe",root],process.cwd());
          if (!scan.stdout.truncated) result.push(...scan.stdout.text.trim().split(/\r?\n/).filter(Boolean));
          if (scan.exitCode > 1 || scan.timedOut || scan.stdout.truncated) discoveryIssues.push({path:root,status:"discovery_unavailable"});
        }
      }
    }
  }
  return { paths:[...new Set(result)], discoveryIssues };
}

export async function doctor(cwd: string) {
  const env = await cacheEnvironment(cwd);
  const tools = [];
  for (const name of ["pwsh", "rg", "bun", "uv", "cargo", "python"]) {
    const discovered = await candidates(name);
    const attempts: any[] = [...discovered.discoveryIssues];
    let selected: string | null = null;
    for (const path of discovered.paths) {
      try { await stat(path); } catch (error: any) {
        if (error.code !== "ENOENT") attempts.push({path,status:"discovery_unavailable"});
        continue;
      }
      if (name === "python" && /[\\/]WindowsApps[\\/]/i.test(path)) { attempts.push({ path, status: "store_alias" }); continue; }
      try {
        const args = name === "pwsh" ? ["-NoProfile", "-NonInteractive", "-Command", "$PSVersionTable.PSVersion.ToString()"] : ["--version"];
        const result = await capture([path, ...args], cwd, env, 512);
        attempts.push({ path, status: result.timedOut ? "timeout" : result.exitCode === 0 ? "ok" : "unavailable", result });
        if (result.exitCode === 0 && !result.timedOut) { selected = path; break; }
      } catch { attempts.push({ path, status: "spawn_denied_or_unavailable" }); }
    }
    tools.push({ name, status: selected ? "ok" : attempts.length ? "unavailable" : "missing", selected, attempts });
  }
  const uv = tools.find(x => x.name === "uv")?.selected;
  const python = tools.find(x => x.name === "python")?.selected;
  const runner = uv && python ? await capture([uv, "run", "--offline", "--no-project", "--no-python-downloads", "--python", python, "python", "-c", "print('runner-ok')"], cwd, env, 1024) : null;
  return { command: "doctor", ok: tools.every(x => x.status === "ok") && runner?.exitCode === 0 && !runner?.timedOut,
    tools, runner, caches: { UV_CACHE_DIR: env.UV_CACHE_DIR, GOCACHE: env.GOCACHE } };
}

export async function readSlice(path: string, start: number, limit: number, chars: number) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const lines: { line: number; text: string }[] = [];
  let pending = "", number = 0, used = 0, truncated = false;
  function accept(text: string) {
    number++;
    if (number < start) return true;
    if (lines.length === limit || used === chars) { truncated = true; return false; }
    const clipped = text.slice(0, chars - used);
    lines.push({ line: number, text: clipped }); used += clipped.length;
    if (clipped.length < text.length) { truncated = true; return false; }
    return true;
  }
  const stream = createReadStream(path, { highWaterMark: 4096 });
  try {
    for await (const chunk of stream) {
      pending += decoder.decode(chunk, { stream: true });
      let end: number;
      while ((end = pending.indexOf("\n")) !== -1) {
        const line = pending.slice(0, end).replace(/\r$/, ""); pending = pending.slice(end + 1);
        if (!accept(line)) return { path, lines, truncated, nextLine: lines.at(-1)!.line + 1 };
      }
      if (pending.length > MAX_FILE) throw new Error("Line exceeds 1 MiB; use a structured reader for this file");
    }
    pending += decoder.decode();
    if (pending) accept(pending);
    return { path, lines, truncated, nextLine: lines.length ? lines.at(-1)!.line + 1 : start };
  } finally { stream.destroy(); }
}

export async function search(root: string, pattern: string | undefined, glob: string[], files: boolean, chars: number) {
  const rg = Bun.which("rg");
  if (!rg) throw new Error("rg is missing from this process PATH; run doctor before declaring it uninstalled");
  const args = files ? ["--files"] : ["--line-number", "--no-heading", "--color", "never", "--max-columns", "240", "--max-columns-preview", "--", pattern!];
  const filters = EXCLUDED.flatMap(x => ["-g", `!${x}/**`]).concat(glob.flatMap(x => ["-g", x]));
  const result = await capture([rg, ...filters, ...args, "."], root, process.env, chars);
  return { command: "search", root, ...result, ok: !result.timedOut && (result.exitCode === 0 || result.exitCode === 1) };
}

function mapping(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export async function validateSkill(path: string, provider: Provider, expected?: string) {
  const errors: string[] = [], warnings: string[] = [];
  let name = basename(dirname(path)), sha256: string | null = null;
  try {
    const size = (await stat(path)).size;
    if (!size || size > MAX_FILE) throw new Error("SKILL.md must be nonempty and at most 1 MiB");
    const raw = await readFile(path);
    sha256 = createHash("sha256").update(raw).digest("hex");
    if (raw.includes(0)) throw new Error("NUL bytes in SKILL.md");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    let front: Record<string, unknown> = {};
    let body = text;
    if (!match) {
      if (provider !== "claude") throw new Error("Missing YAML frontmatter at first line");
      warnings.push("Claude accepts body-only skills; frontmatter is recommended");
    } else {
      const parsed = YAML.parse(match[1]);
      if (parsed !== null && !mapping(parsed)) throw new Error("Frontmatter must be a single mapping");
      front = parsed ?? {}; body = text.slice(match[0].length);
    }
    if (!body.trim()) errors.push("Missing instruction body");
    for (const field of ["name", "description"]) {
      if (front[field] === undefined && provider === "claude") { warnings.push(`Claude will infer missing ${field}`); continue; }
      if (typeof front[field] !== "string" || !String(front[field]).trim()) errors.push(`${field} must be a nonempty string`);
    }
    if (typeof front.name === "string") name = front.name;
    if (provider === "opencode") {
      if (name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name !== basename(dirname(path))) errors.push("OpenCode name must be lowercase kebab-case, 1-64 characters, and match its directory");
      if (typeof front.description === "string" && front.description.length > 1024) errors.push("OpenCode description exceeds 1024 characters");
      if (front.metadata !== undefined && (!mapping(front.metadata) || Object.values(front.metadata).some(x => typeof x !== "string"))) errors.push("OpenCode metadata must be a string-to-string mapping");
    }
    if (provider === "gemini" && name !== basename(dirname(path))) warnings.push("Gemini recommends matching name to directory");
    if (expected && sha256 !== expected.toLowerCase()) errors.push("SHA-256 differs from supplied baseline");
    if (provider === "codex") {
        const metadataPath = join(dirname(path), "agents", "openai.yaml");
      const metadataStat = await stat(metadataPath).catch((error:any) => { if (error.code === "ENOENT") return null; throw error; });
      if (metadataStat) {
          if ((await stat(metadataPath)).size > MAX_FILE) throw new Error("openai.yaml exceeds 1 MiB");
        const metadataBytes = await readFile(metadataPath);
        if (metadataBytes.includes(0)) throw new Error("NUL bytes in openai.yaml");
        const metadata = YAML.parse(new TextDecoder("utf-8", { fatal: true }).decode(metadataBytes));
        if (!mapping(metadata)) errors.push("openai.yaml must be a mapping");
        else if (metadata.policy !== undefined && (!mapping(metadata.policy) ||
          (metadata.policy.allow_implicit_invocation !== undefined && typeof metadata.policy.allow_implicit_invocation !== "boolean"))) errors.push("Invalid Codex invocation policy");
      }
    }
  } catch (error) { errors.push(error instanceof Error ? error.message.slice(0,240) : "Cannot read skill"); }
  return { path, name, sha256, errors, warnings };
}

export async function skills(provider: Provider, roots: string[], manifest?: Record<string, string>) {
  const results = [], issues = [];
  const seenPaths = new Set<string>(), names = new Map<string, string>();
  for (const root of roots) {
    if (!(await stat(root).catch(() => null))) { issues.push({ root, error: "Requested root is missing or inaccessible" }); continue; }
    let found = 0;
    const direct = join(root, "SKILL.md");
    let paths = [direct];
    if (!(await stat(direct).catch(() => null))) {
      const rg = Bun.which("rg"); if (!rg) throw new Error("Skill discovery requires rg");
      const scan = await capture([rg,"--files","--hidden","--follow","-g","SKILL.md",root],process.cwd(),process.env,MAX_FILE);
      if (scan.exitCode > 1 || scan.timedOut || scan.stdout.truncated) {
        issues.push({ root,error:"Skill discovery failed, timed out or exceeded 1 MiB",detail:scan.stderr.text.slice(0,240) }); continue;
      }
      paths = scan.stdout.text.trim().split(/\r?\n/).filter(Boolean);
    }
    for await (const path of paths) {
      found++;
      if (results.length >= 2000) throw new Error("Skill scan exceeds 2000 entries; select narrower roots");
      const canonical = await realpath(path).catch(() => resolve(path));
      const physical = process.platform === "win32" ? canonical.toLowerCase() : canonical;
      if (seenPaths.has(physical)) continue;
      seenPaths.add(physical);
      const result = await validateSkill(path, provider, manifest?.[resolve(path)]);
      const previous = names.get(result.name);
      if (previous) result.warnings.push(`Duplicate discovery name also at ${previous}; check provider precedence or plugin namespace`);
      else names.set(result.name, path);
      results.push(result);
    }
    if (!found) issues.push({ root, error: "No SKILL.md found in requested root" });
  }
  if (manifest) for (const path of Object.keys(manifest)) {
    if (!results.some(x => resolve(x.path) === resolve(path))) issues.push({ root: path, error: "Baseline entry not scanned" });
  }
  return { command: "skills", provider, ok: !issues.length && results.every(x => !x.errors.length),
    scanned: results.length, errors: results.reduce((n,x) => n+x.errors.length, issues.length),
    warnings: results.reduce((n,x) => n+x.warnings.length,0), issues, results };
}

async function main() {
  const { values: v, positionals: p } = parseArgs({ args: process.argv.slice(2), allowPositionals: true, options: {
    cwd: { type: "string" }, file: { type: "string" }, pattern: { type: "string" }, files: { type: "boolean" },
    glob: { type: "string", multiple: true }, start: { type: "string" }, limit: { type: "string" }, chars: { type: "string" },
    provider: { type: "string" }, root: { type: "string", multiple: true }, manifest: { type: "string" }, out: { type: "string" }, timeout: { type: "string" }
  } });
  const cwd = resolve(v.cwd ?? process.cwd());
  const limit = integer(v.limit, 50, 200), chars = integer(v.chars, 8000, 32000);
  let result: any;
  switch (p[0]) {
    case "doctor": result = await doctor(cwd); break;
    case "read":
      if (!v.file) throw new Error("read requires --file");
      result = { command: "read", ok: true, ...await readSlice(resolve(cwd,v.file), integer(v.start,1,10000000),limit,chars) }; break;
    case "search":
      if (!v.files && !v.pattern) throw new Error("search requires --pattern or --files");
      result = await search(cwd,v.pattern,v.glob??[],Boolean(v.files),chars); break;
    case "run": {
      if (!v.file) throw new Error("run requires --file pointing to a PowerShell script");
      const shell = Bun.which("pwsh"); if (!shell) throw new Error("pwsh is unavailable; run doctor");
      result = { command: "run", ...await capture([shell,"-NoProfile","-NonInteractive","-File",resolve(cwd,v.file),...p.slice(1)],cwd,await cacheEnvironment(cwd),chars,integer(v.timeout,60,3600)*1000) };
      result.ok = result.exitCode === 0 && !result.timedOut; break;
    }
    case "skills": {
      if (!["codex","claude","gemini","opencode"].includes(v.provider??"") || !v.root?.length) throw new Error("skills requires --provider codex|claude|gemini|opencode and one or more explicit --root paths");
      let manifest: Record<string,string> | undefined;
      if (v.manifest) {
        if ((await stat(v.manifest)).size > MAX_FILE) throw new Error("Manifest exceeds 1 MiB");
        manifest = JSON.parse(await readFile(v.manifest,"utf8"));
        if (!mapping(manifest) || Object.keys(manifest).some(x=>!isAbsolute(x)) || Object.values(manifest).some(x => typeof x !== "string" || !/^[a-f0-9]{64}$/i.test(x))) throw new Error("Manifest must map absolute SKILL.md paths to SHA-256 hashes");
      }
      result = await skills(v.provider as Provider,v.root.map(x=>resolve(cwd,x)),manifest); break;
    }
    default: throw new Error("Commands: doctor, run --file script.ps1 -- args, read --file path, search --pattern text|--files, skills --provider provider --root path");
  }
  if (v.out) await writeFile(resolve(v.out),JSON.stringify(result,null,2)+"\n");
  if (result.results) {
    const findings = result.results.filter((x:any)=>x.errors.length||x.warnings.length);
    result = { ...result, results: findings.slice(0,limit), omittedFindings: Math.max(0,findings.length-limit) };
  }
  const json = JSON.stringify(result);
  if (json.length <= chars+2048) console.log(json);
  else console.log(JSON.stringify({ command: p[0], ok: result.ok, outputTruncated: true,
    scanned: result.scanned, errors: result.errors, warnings: result.warnings,
    preview: json.slice(0,chars), fullReport: v.out ? resolve(v.out) : null }));
  process.exitCode = result.ok ? 0 : 1;
}

if (import.meta.main) main().catch(error => { console.log(JSON.stringify({ ok:false, error: error.message.slice(0,300) })); process.exitCode=2; });
