# Doodle Memes

A free, hand-drawn meme maker. Pick a template or use your own picture, add text, then copy or download the result. No accounts, no watermark, no server: your pictures never leave your browser.

Built with Next.js (static export), Tailwind CSS and [Doodle UI](https://github.com/KareemGhorab/doodle-ui).

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Add your own templates

1. Drop images into `templates/inbox/`. The file name becomes the template name.
2. Run `pnpm templates:add`. It resizes them, makes thumbnails and adds them to `src/data/templates.json`.
3. Commit and push.

By default a template gets a text box at the top and one at the bottom. To change that, open the template with `pnpm dev`, arrange the boxes, press **Copy layout** and paste the result into the template's `boxes` in `src/data/templates.json`.

Images you add become public in this repo and on the site, so only add ones you have the right to use.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | Builds the static site into `out/` |
| `pnpm start` | Serves the built site locally |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Browser tests against the built site (run `pnpm build` first) |
| `pnpm templates:add` | Imports images from `templates/inbox/` |
| `pnpm templates:check` | Checks files, sizes and licences |
| `pnpm templates:credits` | Rebuilds `CREDITS.md` |

## How it fits together

- `src/engine/`: draws the meme on a canvas. The preview and the exported file use the same function, so they always match.
- `src/state/`: the document, undo history and saved settings.
- `src/components/editor/` and `src/components/templates/`: the interface.
- `src/components/ui/`: Doodle UI components.
- `public/templates/`: template images, served as plain static files.

## Fonts

Impact can't be redistributed, so the app uses the copy already on Windows and macOS and falls back to Anton elsewhere. All bundled fonts have open licences.

## Licence

The code and the original doodle artwork are [MIT](LICENSE). Every other template is public domain or CC0, listed with its source in [CREDITS.md](CREDITS.md).
