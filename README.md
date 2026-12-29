# Doodle Memes

A free, hand-drawn meme maker. Pick a template or use your own picture, add text, then copy or download the result. No accounts, no watermark, no server: the pictures people use never leave their browser.

Built with Next.js (static export), Tailwind CSS and [Doodle UI](https://github.com/KareemGhorab/doodle-ui).

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Add your own templates

### On the site

Open `/upload` (for example https://memes.kareemhany.com/upload). It works on a phone too.

1. The first time on a device, paste a GitHub key. The page links to GitHub with the right permission filled in: a fine-grained token for this repo only, with **Contents: Read and write**.
2. Choose pictures, give them names and search words, and press **Add**.

Once a device has the key, the editor links here too: from the header, from the empty template list, and from a search that finds nothing. That last one fills in the name you searched for.

There is still no server. The page shrinks the pictures in the browser and sends them to this repo as one commit, and that push makes Vercel rebuild the site. GitHub checks the key, so nobody else can add anything. The key stays in that browser. If you lose a device, delete the key under [GitHub's token settings](https://github.com/settings/personal-access-tokens).

A template with the search word `egyptian` is also listed under **Egyptian**.

### From the command line

1. Drop images into `templates/inbox/`. The file name becomes the template name.
2. Run `pnpm templates:add`. It resizes them, makes thumbnails and adds them to `src/data/templates.json`.
3. Commit and push.

By default a template gets a text box at the top and one at the bottom. To change that, open the template with `pnpm dev`, arrange the boxes, press **Copy layout** and paste the result into the template's `boxes` in `src/data/templates.json`.

Images you add become public in this repo and on the site, so only add ones you have the right to use.

### Categories and order

`src/data/categories.json` groups similar templates. Each group is a filter button in the template list, and the groups in order make up the **All** list. New templates show last in **All** until they have a category.

In Claude Code, run `/categorize-templates` to sort them in. It looks at the pictures, so nothing has to be tagged by hand.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | Builds the static site into `out/` |
| `pnpm start` | Serves the built site locally |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Browser tests against the built site (run `pnpm build` first) |
| `pnpm templates:add` | Imports images from `templates/inbox/` |
| `pnpm templates:check` | Checks files, sizes, licences and categories |
| `pnpm templates:credits` | Rebuilds `CREDITS.md` |
| `pnpm templates:sheets` | Draws contact sheets of all templates, or with `--new` only the ones without a category |

## How it fits together

- `src/engine/`: draws the meme on a canvas. The preview and the exported file use the same function, so they always match.
- `src/state/`: the document, undo history and saved settings.
- `src/components/editor/` and `src/components/templates/`: the interface.
- `src/components/ui/`: Doodle UI components.
- `src/library/`: the rules every template has to meet, shared by the upload page and the scripts.
- `public/templates/`: template images, served as plain static files.

## Search engines

Every page and picture is sent with `noindex`, so search engines leave the site out of their results. Anyone with the address can still open it. There is no `robots.txt` on purpose: a crawler that isn't allowed to read a page never sees its `noindex`.

## Fonts

Impact can't be redistributed, so the app uses the copy already on Windows and macOS and falls back to Anton elsewhere. All bundled fonts have open licences.

## Licence

The code and the original doodle artwork are [MIT](LICENSE). That doesn't include the template pictures the site owner added, which belong to their own creators. [CREDITS.md](CREDITS.md) lists each one with its source, and marks the templates the site owner added.
