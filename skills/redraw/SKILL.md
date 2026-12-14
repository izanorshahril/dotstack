---
name: redraw
description: Show a decision, comparison, risk check, process or set of numbers as a clear visual card. Use when the user asks to visualize something, or wants an infographic, a decision card, a tradeoff or risk chart, or a picture of options. Not for designing an app's interface or for images and artwork.
---

# Redraw

Make one picture that helps the user understand or decide faster than text would.
If a sentence or a small table does that better, say so and give them that.

## Choose the form

| The user needs to | Form |
| --- | --- |
| Choose between two to four options | Decision card |
| See how risky one thing is | Risk card |
| Follow steps, or see who talks to what | Flow diagram, at most about nine boxes |
| See what happens when | Timeline |
| Compare amounts or see a trend | Bar or line chart, with real numbers and units |

Decision and risk cards use [`card.html`](card.html) in this folder.
For the other forms use the harness's own drawing tool, else Mermaid where the harness shows it, else one self-contained HTML file in the style of `card.html`.

## Get the content right first

- Use facts you have checked. Never invent a number or rating to fill a space; mark it `unknown`, or say that it is an example.
- Use everyday words for field names, so that nobody needs a legend.
- Say what each option gives, not only what it costs; otherwise doing nothing always looks best.
- Point every field the same way: further out is more risk or more cost.
- Give no total score. One serious risk can matter more than five small ones.

| Card | Fields |
| --- | --- |
| Decision | Work to build, Upkeep, Could go wrong, Hard to undo |
| Risk | Could go wrong, Hard to undo, Not proven, Private data, Changes for users, New parts |

Change the fields when others decide the matter, such as price or waiting time; use three to seven.

| Level | Meaning |
| --- | --- |
| `low` | Small, and easy to live with or fix |
| `medium` | Noticeable: plan for it |
| `high` | Serious: lost data, a security hole, wrong results nobody notices, large cost, or no way back |
| `unknown` | Not checked. It is drawn as far out as `high`, so that a gap never looks safe |

"Could go wrong" is the worst realistic result, not the worst imaginable one.

## Make a decision or risk card

1. Copy `card.html` to a new file: the folder the user names, else the system's temporary folder. Never edit the original.
2. Replace the `{}` inside `<script type="application/json" id="data">` with the data below. Change nothing else. Write every `<` in the data as `\u003c`.
3. Open it and look at it. A mistake in the data shows as a message on the page. If you cannot open it, say that you have not seen it.
4. Show it: in the harness's own preview, panel or canvas if it has one, else give the user the file to open in a browser. Add the result in one or two sentences of text, for anyone who cannot see the card.

```json
{
  "title": "Backup reminder",
  "summary": "One line of context",
  "cards": [
    {
      "name": "Should it only remind you, or also make the backup?",
      "note": "Decides most of what gets built",
      "fields": ["Work to build", "Upkeep", "Could go wrong"],
      "options": [
        {
          "name": "Remind, then back up on click",
          "gain": "You stay in control, and the backup is one click away",
          "recommended": true,
          "ratings": [
            { "level": "medium", "why": "reminder and backup both need building" },
            { "level": "low" },
            { "level": "unknown", "why": "save locations not checked yet" }
          ]
        }
      ]
    }
  ]
}
```

A decision card needs two to four `options`, with one recommended at most.
A risk card has `ratings` directly in the card instead of `options`.
Give one rating per field, in the same order, with a `why` of a few words for everything except `low`.
One file can hold several cards. The page numbers the decisions and letters the options, so "1a, 2c" from its "Copy answer" button is the user's full answer.

The page works offline and sends nothing anywhere.
Keep secrets, customer data and personal details out of it all the same, since a file gets shared.
