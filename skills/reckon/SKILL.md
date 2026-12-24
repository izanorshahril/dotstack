---
name: reckon
description: Sort, label, route or score many items with the cheapest judge that is good enough - code first, then a decision model with a confidence floor, then a stronger model for what is left. Use when the same small judgement repeats over about 20 items or more, such as triage, tagging, relevance or matching, or when a script needs a yes/no or multiple-choice answer. Not for one hard decision, deleting data or reviewing code.
---

# Reckon

Give each small judgement to the cheapest judge that gets it right, and keep the expensive one for what is left.

## Choose the judge

| Order | Judge | Use when |
| --- | --- | --- |
| 1 | Code: a rule, number, date, pattern or lookup | The answer can be computed. Always do this part first, and compute comparisons before asking a model |
| 2 | Decision model (`reckon.py`, Gemini Decision 2) | A closed question about public text: yes/no, one of a fixed list, or a level on a scale |
| 3 | Small model, the Helper role in `%APPDATA%\agents\FLEET.md` | Private text, or an answer that needs a sentence of reasoning |
| 4 | You | What the others were unsure about, and anything costly to get wrong |
| 5 | The user | Taste, money, publishing, data loss or scope |

A decision model reads only what you send.
It does not know what is current, what the user already has or what replaced what, so do not ask it whether something is outdated, worth keeping or needs a closer look.
Its answer may order a list or choose a route; it never deletes, sends or publishes anything by itself.

## Ask well

- One decision per question, phrased positively, with the whole question in `instructions`: the model never sees the question's name.
- For a choice, describe each option in a few words that separate it from its neighbours, and add an `other` option, since the probabilities always add up to 1 even when nothing fits.
- Send only the fields the question needs.
- Ask several questions about the same item in one call. Adding or removing a question can shift the others slightly, so test the set you will run.

## Run

1. Write 20 to 30 right answers by hand, or take them from data already labelled, before seeing the model's answers. Include awkward cases.
2. Run that sample with `--labels`. It prints how many answers are kept and how many are right at each confidence floor.
3. Take the lowest floor that is accurate enough for this use. If none is, fix the question or move down the table.
4. Run the rest with `--min <floor>`. Unsure items go to `<out>.check.jsonl`; send only those to the next judge.
5. Read a few confident answers too, since a model can be sure and wrong.

```powershell
python -I <skill-dir>/reckon.py --public --items sample.jsonl --questions questions.json --out sample-out.jsonl --labels labels.jsonl
```

`python -I <skill-dir>/reckon.py --help` gives the file formats.
The script needs only Python, paces itself under the free limits, retries, resumes a stopped run and prints one line of JSON.

**Public text only.** On the free tier Google may use what it is sent.
Private code, prompts, logs, customer data and names go to judge 3 instead; `--public` is your statement that you checked.

Without a key or network, skip judge 2 and say so.

## Report

How many items each judge settled, the accuracy on the labelled sample, the floor used, and what is still open.
