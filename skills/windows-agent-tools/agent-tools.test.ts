import { expect, test } from "bun:test";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cacheEnvironment, capture, readSlice, search, skills, validateSkill } from "./agent-tools";

async function fixture(run: (root: string) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), "agent-tools-"));
  try { await run(root); } finally { await rm(root,{recursive:true,force:true}); }
}

async function skill(root: string, name: string, contents: string | Uint8Array) {
  const folder = join(root,name);
  await mkdir(folder,{recursive:true});
  const path = join(folder,"SKILL.md"); await writeFile(path,contents); return path;
}

test("provider validation accepts extension fields and applies provider-specific constraints", async () => fixture(async root => {
  const path = await skill(root,"fixture","---\nname: Fixture Display\ndescription: Test parser\nversion: 2\nargument-hint: '[path]'\nmetadata:\n  enabled: true\n---\nRead the selected file.\n");
  expect((await validateSkill(path,"codex")).errors).toEqual([]);
  expect((await validateSkill(path,"gemini")).errors).toEqual([]);
  expect((await validateSkill(path,"opencode")).errors.length).toBe(2);
  const body = await skill(root,"body","Read a selected file.\n");
  expect((await validateSkill(body,"claude")).errors).toEqual([]);
  expect((await validateSkill(body,"codex")).errors.length).toBe(1);
}));

test("corrupt bytes and YAML fail without relying on the Windows locale", async () => fixture(async root => {
  for (const bytes of [new Uint8Array([0,0,0]),new Uint8Array([0xff,0xfe]),"---\nname: [unterminated\n---\nBody\n"]) {
    const path = await skill(root,"corrupt",bytes);
    expect((await validateSkill(path,"codex")).errors.length).toBeGreaterThan(0);
  }
}));

test("Codex invocation metadata and baseline hashes are checked", async () => fixture(async root => {
  const path = await skill(root,"fixture","---\nname: fixture\ndescription: Unicode 日本語\n---\nBody\n");
  const before = await validateSkill(path,"codex");
  expect(before.errors).toEqual([]);
  await mkdir(join(root,"fixture","agents"));
  await writeFile(join(root,"fixture","agents","openai.yaml"),"policy:\n  allow_implicit_invocation: invalid\n");
  expect((await validateSkill(path,"codex",before.sha256!)).errors.length).toBe(1);
  expect((await validateSkill(path,"gemini",before.sha256!)).errors).toEqual([]);
  expect((await validateSkill(path,"gemini","0".repeat(64))).errors.length).toBe(1);
  await writeFile(join(root,"fixture","agents","openai.yaml"),new Uint8Array([0,0]));
  expect((await validateSkill(path,"codex")).errors).toContain("NUL bytes in openai.yaml");
}));

test("skill inventory reports missing roots, duplicate names and missing baseline entries", async () => fixture(async root => {
  await skill(root,"a","---\nname: same\ndescription: A\n---\nBody\n");
  await skill(root,"b","---\nname: same\ndescription: B\n---\nBody\n");
  const result = await skills("codex",[root]);
  expect(result.ok).toBe(true); expect(result.scanned).toBe(2); expect(result.warnings).toBe(1);
  expect((await skills("codex",[join(root,"absent")])).ok).toBe(false);
  expect((await skills("codex",[root],{[join(root,"absent","SKILL.md")]:"0".repeat(64)})).ok).toBe(false);
}));

test("reading a huge line and bounded range reports incomplete coverage", async () => fixture(async root => {
  const path = join(root,"large.txt");
  await writeFile(path,"first\n"+"界".repeat(50000)+"\nthird\nfourth\n");
  const clipped = await readSlice(path,2,10,40);
  expect(clipped.lines[0].line).toBe(2); expect(clipped.lines[0].text.length).toBe(40); expect(clipped.truncated).toBe(true);
  const range = await readSlice(path,3,1,100);
  expect(range.lines.map(x=>x.text)).toEqual(["third"]); expect(range.truncated).toBe(true);
}));

test("search excludes dependencies and handles no matches separately from errors", async () => fixture(async root => {
  await mkdir(join(root,"node_modules"));
  await writeFile(join(root,"node_modules","hidden.md"),"needle hidden");
  await writeFile(join(root,"selected.md"),"needle "+"x".repeat(5000));
  const result = await search(root,"needle",["*.md"],false,80);
  expect(result.ok).toBe(true); expect(result.stdout.text).not.toContain("hidden"); expect(result.stdout.truncated).toBe(true);
  expect((await search(root,"absent",[],false,200)).exitCode).toBe(1);
  expect((await search(root,"[",[],false,200)).ok).toBe(false);
}));

test("child output remains bounded and preserves a failing exit code", async () => fixture(async root => {
  const result = await capture([process.execPath,"-e","process.stdout.write('x'.repeat(100000)); process.stderr.write('y'.repeat(100000)); process.exit(7)"],root,process.env,1000);
  expect(result.exitCode).toBe(7); expect(result.stdout.text.length).toBe(1000); expect(result.stderr.text.length).toBe(1000);
  expect(result.stdout.bytes).toBe(100000); expect(result.stderr.truncated).toBe(true);
  const timeout = await capture([process.execPath,"-e","setTimeout(()=>{},5000)"],root,process.env,100,100);
  expect(timeout.timedOut).toBe(true);
}));

test("child cache overrides do not mutate the parent environment", async () => fixture(async root => {
  const before = process.env.UV_CACHE_DIR;
  const env = await cacheEnvironment(root);
  expect(env.UV_CACHE_DIR).toBe(join(root,".scratch","agent-tools","uv"));
  expect(process.env.UV_CACHE_DIR).toBe(before);
  if (process.platform === "win32") {
    const file = join(root,"fixture.ps1");
    await writeFile(file,"if ($args[0] -cne 'literal space') { exit 9 }; Write-Output $env:UV_CACHE_DIR; exit 7");
    const result = await capture([Bun.which("pwsh")!,"-NoProfile","-NonInteractive","-File",file,"literal space"],root,env);
    expect(result.exitCode).toBe(7); expect(result.stdout.text).toContain(env.UV_CACHE_DIR!);
    expect(result.stderr.text).not.toContain("starship");
  }
}));
