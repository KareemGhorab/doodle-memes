---
name: categorize-templates
description: Looks at every meme template in this repo, groups them into categories by similarity, and sorts them so look-alikes sit together. Writes src/data/categories.json, which drives the category filter buttons and the order of the All list in the template picker. Use whenever the user wants templates categorized, grouped, sorted, tidied or re-ordered, wants filters added, renamed, merged or split, or has just added templates (upload page or pnpm templates:add) that need a place, even if they don't say "category".
---

# Categorize templates

The result is one file, `src/data/categories.json`:

```json
[
  { "id": "choices", "label": "Choices", "templates": ["two-buttons", "four-buttons"] }
]
```

Order means something at both levels. Categories appear as filter buttons in this order, after All, Recent and Custom. The All list is every category's templates end to end. Templates that aren't in the file still work: they show last in All and under no category, which is where new uploads wait until this skill runs.

Only this file changes. Leave `templates.json` alone: the upload page rewrites it, and its first entry is the template the editor opens with.

## 1. See what's there

```bash
pnpm templates:sheets
```

This prints how many templates have no category and draws numbered contact sheets, in the current All order, with each slug and category under its picture. Read every sheet it lists. The pictures matter because names mislead: "Epic Handshake" doesn't say that it has room for three labels.

Then read the names and tags for what a picture can't tell you, such as the usual joke:

```bash
node -e 'for (const t of require("./src/data/templates.json")) console.log(t.slug, "|", t.name, "|", t.tags.join(", "), "|", t.boxes.length, "boxes")'
```

If a thumb is unclear, open the full picture in `public/templates/`.

**Pick the mode:**
- **File missing, or the user wants a fresh start:** do every step below.
- **Categories exist and some templates are new:** use `pnpm templates:sheets --new` to see just those, and slot each one next to its closest match. Keep the existing ids, labels and order, because people learn where things are. Suggest a new category only if several new ones fit nowhere.
- **The user asked for a specific change** (rename, merge, split, move): make that change only.

## 2. Choose the categories

Group by **what the meme is for**: the kind of joke someone wants to make. A person opens the picker thinking "I need one for a bad decision", so two memes are similar when you could swap one for the other and the joke still works. Shared characters or art style are weaker signals, since search already finds "spongebob". Use those for the order within a category.

- Aim for 6 to 10 categories with roughly 8 to 25 templates each. The buttons sit above the list on phones too, so every extra row hides templates.
- Labels are one or two everyday words, at most 14 characters, that say what's inside without explanation ("Choices", not "Decision paralysis"). They shouldn't repeat All, Recent, Custom, Egyptian, Doodles, Art or Photos.
- Every template goes in exactly one category, the one where someone would look first. A template in two would appear twice in All.
- Avoid a "Misc" category. If a few don't fit, the boundaries are probably wrong, so redraw them.

## 3. Sort by similarity

Within a category, order the templates as a chain in which each one resembles the one before it. From strongest link to weakest:

1. Versions of the same meme (one panel and both panels, original and edit)
2. The same setup or format (all the handshakes, all the "levels" charts)
3. The same characters, show or game
4. The same feeling or subject

Start with the best-known one. Order the categories the same way, so that neighbours are related and the last template of one leads sensibly into the first of the next.

## 4. Write and check

Write `src/data/categories.json`, then:

```bash
pnpm templates:check
pnpm templates:sheets
```

The check fails on unknown slugs, repeats and bad ids, and counts templates left without a category. That count should be 0 after a full run.

Read the new sheets as well. They now show the real All order, and a wrong neighbour stands out in a way it doesn't in a list of slugs. Fix what looks out of place and check again.

## 5. Report

Give the user the categories with their counts, and name the few templates that could have gone elsewhere, so they can correct you cheaply. Don't commit unless asked.
