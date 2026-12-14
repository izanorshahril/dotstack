---
name: reconfirm
description: Settle the few decisions only the user can make before work starts, in a short Q&A with options and recommendations.
disable-model-invocation: true
---

# Reconfirm

Check the plan with the user before building, so that a vague idea becomes settled decisions with as few questions as possible.
You decide what you can, show it, and ask only what is truly the user's.
Build nothing until the user says to go on.

## 1. Look first

Read what already answers the question: the request, this conversation, the project's guidance, code and docs, and the web when the facts are outside.
Never ask for something you could look up, or something the user already said.
If one fact would change the questions, find it before asking.

## 2. Sort every open point

| Kind | Test | What to do |
| --- | --- | --- |
| Fact | It can be looked up | Find it |
| Default | One choice is sensible here, or it is cheap to change later | Choose it and list it for veto |
| Decision | The answer changes what gets built, and depends on the user's taste, priorities, budget, risk or knowledge you cannot reach | Ask |
| Needs a look | Nobody can judge it in words, such as how something should look or feel | Propose a quick sketch or prototype instead of a question |

When unsure between default and decision, ask yourself what happens if you guess wrong: easy to undo is a default, costly or hard to undo is a decision.
Keep the plan in proportion to the size and stakes of the project.

## 3. Ask one round

Start with one or two sentences on what you understood, so that a wrong goal is caught first.

Then list the defaults, a line each: the choice and a short reason. Say that silence accepts them.

Then ask **at most three questions**, the ones with the largest consequences first. For each:

- say what it decides and why it matters, in plain words that need no earlier context;
- give two to four real alternatives with their trade-offs, not one idea to say yes to;
- put your recommendation first and give the reason;
- mark it when it is hard to undo.

When the options differ in several ways that matter, compare them in a table instead of long text; skip it for a simple choice:

| | a. <option> (recommended) | b. <option> |
| --- | --- | --- |
| What you get | | |
| Work to build | Low | Medium - why |
| Upkeep | | |
| Could go wrong | | |
| Hard to undo | | |

Rate each cost Low, Medium or High and give the reason in a few words unless it is Low.
"Could go wrong" is the worst realistic result: Low is a small annoyance, Medium a failure that gets noticed, High lost data, a security hole or wrong results nobody notices.
Write "Not checked" instead of guessing Low.
Leave out rows that are the same for every option, and add no total: one High can matter more than five Lows.

Questions in one round must not depend on each other.
Use the harness's own question tool when it has one, with the defaults in the message before it; otherwise number the questions and letter the options, so that "1a, 2c" is a full answer.

No decisions left to ask is a good result: show the defaults and go to step 5.

## 4. Another round, only if needed

Work the answers through first; they often settle other points.
Ask again only when an answer opened a decision that passes the same test, or when more than three were waiting. Number the questions on from the last round.
An unanswered question is still open: ask it again if it matters, or make it a default and say so.
"You decide" means take your recommendation.
If the user changes the goal, sort the points again instead of carrying on with the old ones.

If many decisions are still open after two rounds, the idea is too big: suggest the smallest part worth settling first.

## 5. Finish

List what was settled in a few lines: decisions, accepted defaults, what is out of scope, and anything still unknown with how to find out.
Offer to save it where the project keeps such notes when later sessions will need it; do not create a file unasked.
Then ask whether to start.
