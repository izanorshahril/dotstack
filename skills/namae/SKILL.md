---
name: namae
description: Find a name for a project, tool, skill or feature. Learns the naming pattern of the user's existing projects, gathers ideas in one round, from other models too if the user agrees, checks for conflicts and recommends one name. Use when the user is looking for a name, wants to rename one of these, or asks what to call it or whether a name is good. Not for variables, functions or files, or for carrying out a rename whose new name is already decided.
---

# Namae

"Name" in three languages at once: *name* in English, *nama* in Malay, *namae* in Japanese.

Find one good name in a single round: the user should leave with a short list and a clear pick, not more homework.
Suggest only; rename or create nothing until the user chooses.

If you were launched to suggest names, answer the brief directly and start no other agents.

## 1. Know what is being named

Find out what it does, who uses it, where it will be seen and typed, and whether it is work or personal.
Read this from the request, the project's README or guidance, and where it lives. Ask only when work or personal is unclear, or the purpose is, and put the question about models from step 4 in the same message.

Judge names the user already suggested along with the new ones, fairly.

## 2. Learn the pattern

List the names of the user's existing projects: the sibling folders, a project index if there is one, and their own repositories.
Keep work and personal names apart, and look for:

- themes, word types, length, and how compounds are built;
- endings or prefixes that already mark a kind of project, which a new name should use only for that kind;
- names too close to confuse with the new one.

Then read the user's naming preferences, if they keep any: `%APPDATA%\agents\NAMING.md` (`~/.config/agents/NAMING.md` outside Windows).
What the user says now comes first, then that file, then the pattern.
With neither a pattern nor preferences, use the good practices below; for a personal project, offer a mix of themes and let the choice show the taste.

## 3. What makes a name good

Every name should be:

- easy to type: short, plain letters, no odd spelling;
- easy to say, and spelled the way it sounds;
- easy to remember;
- easy to connect to its purpose, at once or after one sentence;
- free of conflicts, and of awkward meanings in languages its users speak.

| Kind | Style |
| --- | --- |
| Work | Professional and self-explanatory, often two plain words combined, so a colleague can guess the purpose. No jokes, lore or personal themes |
| Personal | Unique and catchy, built on an iconic word from the user's themes: games, music, films, art or other pop culture. Choose words the general public can say and enjoy without knowing the source |

A theme word must fit the purpose as well as the theme. Use a general word from a work rather than its title, a trademark or a main character's name when the project may be published.

## 4. Gather ideas

Write your own ideas first, at least eight, from different angles: plain words, compounds, and the user's themes for a personal project.
The model running this skill is enough on its own, whatever its provider or tier; other models only add variety.

### Other models, only if the user agrees

Start no other model until the user says yes: they may have one provider, a small plan or only the lowest tier.
Agreement is in the request, in the preferences file, or in the answer to one short question that names the models you can reach here and says they use the user's quota.
If the user says no, does not answer, or no other model can be reached, go on alone without asking again.

| Provider | Model | Effort |
| --- | --- | --- |
| Anthropic | Claude Opus, as a Claude subagent or through Claude Code | medium |
| OpenAI | GPT Astra, through Codex | medium |
| Google | Gemini Neon, through Agy | medium |

Skip the row of the provider you are running on, since your own ideas fill that seat, and ask the others that the user allowed.
Use the latest version of each line the user's plan includes, or the smaller model they name; never move up a tier.
Ask them in parallel, once, with the same brief, read-only and with no agents of their own. If one fails, go on without it and say so.

The brief goes to those providers, and candidate names go into public searches in step 5.
Describe a work project by its general purpose only: no employer, client, product or internal project names.

```text
Suggest names. Answer fully in this reply: no plan, no files, no commands, no agents, no web search.
What it is: <purpose, users, where the name is typed or seen>
Kind: <work or personal, with the style for it>
Fits beside: <existing names, or the pattern described in general terms>
Themes and taste: <personal only>
Already suggested, judge these too: <names>
Avoid: <taken, confusing or reserved names and endings>
Wanted: one word of 4 to 10 letters, or two short words combined. Easy to type, say and
remember, with a purpose people can guess. Use only references you are sure are real, say
exactly what each refers to, and mark any doubt.
Return: 1. your 8 best names: name, meaning or reference, why it fits, main risk.
2. one line on each name already suggested. 3. your top 3 in order.
```

## 5. Check for conflicts

Take the best six or so and check each one where it would matter, with the tools you have:

- the user's own projects, commands and skills;
- GitHub repositories: `gh api -X GET search/repositories -f q="<name> in:name"`, looking at what the top results do, not only the count;
- the package registry of its stack, when it will be published;
- for a skill: `gh api -X GET search/code -f q='"name: <name>" filename:SKILL.md'`;
- the web: companies, products, and security or slang meanings of the word.

A well-known product, or anything that does the same job, is a serious conflict; a forgotten repository is not.
Check any lore or foreign word you plan to recommend against a source.
Finding nothing does not prove a name is free: say where you looked, and what you could not check. For a product going public, say that a trademark and domain check is still needed.

## 6. Recommend

Lead with the pick and why, in a sentence or two.
Then a table of the best five to eight, best first: name, meaning or theme, why it fits, what is against it, conflicts found.
Give a verdict on each name the user suggested, and name a runner-up.
End by asking which one to use.

If the user wants another round, use what they liked and rejected; do the thinking yourself, and ask other models again only if the direction has changed and the user agrees.

## 7. After the choice

For something that already has a name, first list everything a rename touches: folders, links, commands, packages, documents, schedules and remotes. Make those changes once the user agrees.
If the choice showed a lasting preference, offer to add it to the preferences file. The same goes for a standing yes or no to other models.
