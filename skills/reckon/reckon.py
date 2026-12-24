"""Answer the same closed questions about many public items with Gemini Decision 2.

Usage:
  python -I reckon.py --public --items items.jsonl --questions questions.json --out answers.jsonl
  python -I reckon.py --public --items sample.jsonl --questions questions.json --out s.jsonl --labels labels.jsonl

items.jsonl      one {"id": "...", "text": "..."} per line
questions.json   {"<name>": {"type": "noul|choice|score", "instructions": "...", "criteria": ...}}
labels.jsonl     one {"id": "...", "<name>": "<right answer>"} per line; yes/no answers are true or false

Answers already in --out for the same text and questions are kept, so a stopped run resumes.
Items under --min confidence go to <out>.check.jsonl for a person or a stronger model.
The key comes from GEMINI_API_KEY, else the Windows credential "google-gemini". It is never printed.
Exit codes: 0 done, 1 some items failed, 2 wrong usage or no key.
"""
import argparse
import collections
import concurrent.futures
import ctypes
import hashlib
import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.request

URL = "https://generativelanguage.googleapis.com/v1beta/decisions"
MODEL = "gemini-decision-2"
SECRET = re.compile(
    r"AIza[\w-]{30}|\bsk-[\w-]{20,}|\bgh[pousr]_\w{30}|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY")


def stop(message):
    print(json.dumps({"ok": False, "error": message}), file=sys.stderr)
    raise SystemExit(2)


def windows_key(name):
    from ctypes import wintypes as w

    class Credential(ctypes.Structure):
        _fields_ = [("Flags", w.DWORD), ("Type", w.DWORD), ("TargetName", w.LPWSTR),
                    ("Comment", w.LPWSTR), ("LastWritten", w.FILETIME), ("Size", w.DWORD),
                    ("Blob", ctypes.POINTER(ctypes.c_ubyte)), ("Persist", w.DWORD),
                    ("AttributeCount", w.DWORD), ("Attributes", ctypes.c_void_p),
                    ("TargetAlias", w.LPWSTR), ("UserName", w.LPWSTR)]

    api = ctypes.WinDLL("advapi32", use_last_error=True)
    api.CredReadW.argtypes = [w.LPCWSTR, w.DWORD, w.DWORD,
                              ctypes.POINTER(ctypes.POINTER(Credential))]
    api.CredFree.argtypes = [ctypes.c_void_p]
    found = ctypes.POINTER(Credential)()
    if not api.CredReadW(name, 1, 0, ctypes.byref(found)):
        return ""
    try:
        return ctypes.string_at(found.contents.Blob, found.contents.Size).decode("utf-16-le").strip()
    finally:
        api.CredFree(found)


class SameHostOnly(urllib.request.HTTPRedirectHandler):
    """A redirect would carry the key to another address."""

    def redirect_request(self, *_):
        return None


class Pace:
    """Keeps requests and tokens per minute under the limits."""

    def __init__(self, requests, tokens):
        self.requests, self.tokens = requests, tokens
        self.used = collections.deque()
        self.lock = threading.Lock()

    def take(self, estimate):
        while True:
            with self.lock:
                now = time.monotonic()
                while self.used and now - self.used[0][0] > 60:
                    self.used.popleft()
                spent = sum(entry[1] for entry in self.used)
                if not self.used or (len(self.used) < self.requests
                                     and spent + estimate <= self.tokens):
                    entry = [now, estimate]
                    self.used.append(entry)
                    return entry
            time.sleep(0.5)


def read_lines(path):
    with open(path, encoding="utf-8-sig") as file:
        return [json.loads(line) for line in file if line.strip()]


def value(answer):
    kind = answer["type"]
    if kind == "noul":
        return answer["noul"] >= 0.5
    if kind == "score":
        return round(answer["score"])
    return answer["choice"]


def ask(opener, key, pace, text, questions):
    body = json.dumps({"model": MODEL, "input": text, "questions": questions}).encode()
    request = urllib.request.Request(
        URL, body, {"x-goog-api-key": key, "Content-Type": "application/json"})
    error = ""
    for attempt in range(5):
        entry = pace.take(len(body) // 3)
        try:
            with opener.open(request, timeout=30) as response:
                reply = json.load(response)
            entry[1] = reply["usage"]["total_tokens"]
            return reply["answers"], entry[1], ""
        except urllib.error.HTTPError as failure:
            detail = failure.read().decode("utf-8", "replace").replace(key, "[key]")[:200]
            error = f"HTTP {failure.code}: {detail}"
            if failure.code != 429 and failure.code < 500:
                break
        except (OSError, ValueError, KeyError) as failure:
            error = type(failure).__name__
        time.sleep(2 ** attempt * 2)
    return None, 0, error


def compare(answers, labels, questions):
    """Accuracy and coverage at each confidence floor, for choosing --min."""
    report = {}
    for name in questions:
        pairs = [(answers[row["id"]][name]["confidence"],
                  value(answers[row["id"]][name]) == row[name])
                 for row in labels if name in row and row["id"] in answers]
        rows = []
        for floor in (0, 0.5, 0.6, 0.7, 0.8, 0.9):
            kept = [right for confidence, right in pairs if confidence >= floor]
            rows.append({"min": floor, "kept": len(kept), "of": len(pairs),
                         "right": sum(kept)})
        report[name] = rows
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--items", required=True)
    parser.add_argument("--questions", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--labels")
    parser.add_argument("--min", type=float, default=0.8)
    parser.add_argument("--rpm", type=int, default=180)
    parser.add_argument("--tpm", type=int, default=45000)
    parser.add_argument("--public", action="store_true",
                        help="confirms that every item may be made public; required, because "
                             "the free tier may use what it is sent")
    args = parser.parse_args()
    if not args.public:
        stop("pass --public only if every item may be made public")
    items = read_lines(args.items)
    with open(args.questions, encoding="utf-8-sig") as file:
        questions = json.load(file)
    ids = [item["id"] for item in items]
    if len(set(ids)) != len(ids):
        stop("item ids must be unique")
    secret = [item["id"] for item in items if SECRET.search(item["text"])]
    if secret:
        stop(f"these items look like they hold a key: {secret[:5]}")
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key and os.name == "nt":
        key = windows_key("google-gemini")
    if not key:
        stop("no key in GEMINI_API_KEY or the Windows credential google-gemini")

    shape = json.dumps(questions, sort_keys=True)
    mark = {item["id"]: hashlib.sha256((shape + "\n" + item["text"]).encode()).hexdigest()[:16]
            for item in items}
    done = {}
    if os.path.exists(args.out):
        done = {row["id"]: row["answers"] for row in read_lines(args.out)
                if mark.get(row["id"]) == row["mark"]}
    todo = [item for item in items if item["id"] not in done and item["text"].strip()]
    kept = len(done)
    failed = {item["id"]: "empty text" for item in items if not item["text"].strip()}
    opener = urllib.request.build_opener(SameHostOnly)
    pace = Pace(args.rpm, args.tpm)
    tokens, started = 0, time.monotonic()
    with open(args.out, "a", encoding="utf-8", newline="\n") as out, \
            concurrent.futures.ThreadPoolExecutor(4) as pool:
        jobs = {pool.submit(ask, opener, key, pace, item["text"], questions): item["id"]
                for item in todo}
        for job in concurrent.futures.as_completed(jobs):
            item_id = jobs[job]
            answers, used, error = job.result()
            tokens += used
            if answers is None:
                failed[item_id] = error
                continue
            done[item_id] = answers
            out.write(json.dumps({"id": item_id, "mark": mark[item_id], "answers": answers},
                                 ensure_ascii=False) + "\n")
            out.flush()

    unsure = [{"id": i, "why": failed.get(i) or [n for n in questions
                                                if done[i][n]["confidence"] < args.min]}
              for i in ids
              if i in failed or any(done[i][n]["confidence"] < args.min for n in questions)]
    with open(args.out + ".check.jsonl", "w", encoding="utf-8", newline="\n") as file:
        file.writelines(json.dumps(row, ensure_ascii=False) + "\n" for row in unsure)
    summary = {"ok": not failed, "items": len(items), "reused": kept, "failed": len(failed),
               "to_check": len(unsure), "tokens": tokens,
               "seconds": round(time.monotonic() - started, 1),
               "answers": {n: dict(collections.Counter(str(value(a[n])) for a in done.values()))
                           for n in questions}}
    if args.labels:
        summary["against_labels"] = compare(done, read_lines(args.labels), questions)
    print(json.dumps(summary, ensure_ascii=False))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
