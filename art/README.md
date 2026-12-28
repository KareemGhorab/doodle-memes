# The art

Every drawing here is original and made by code in this folder. No memes, photos,
characters or other people's artwork were copied, traced or used as a reference.

## Redraw it

```
pnpm exec tsx art/build.ts --manifest   # art/templates/*.svg and manifest.json
pnpm exec tsx art/stickers.ts           # public/stickers/*.svg and src/data/stickers.json
pnpm exec tsx art/brand.ts              # logo, icons and share image
pnpm exec tsx art/sheets.ts <folder>    # contact sheets for checking by eye
```

The random wobble is seeded by name, so the same code always gives the same files.
`brand.ts` needs the Playwright Chromium, because the share image uses the
Cabin Sketch and Neucha web fonts. Nothing else needs a browser.

## The cast

| Name | Looks like | Usually |
| --- | --- | --- |
| Dollop | yellow gumdrop with three hairs | the everyman |
| Twill | tall blue post in a striped jumper, slanted top, fringe | proud, smug, in charge |
| Lump | wide clay loaf with freckles | grumpy or asleep |
| Nib | green drop with a bent tip and dimples | keen, then overwhelmed |
| Crumb | tiny white pebble with a curl | small, and facing something big |

House marks: the left eye is a little bigger than the right, and blush is three red
pencil strokes, never a circle. Limbs are single ink lines.

## The colours

From the theme: ink `#333333`, white, greys `#f0efef` `#e5e5e5` `#9a9a9a`, red `#d64545`.

The crayon box: butter `#f7d774`, sage `#abcb9b`, sky `#abd1e4`, clay `#eea98c`,
kraft `#e4c799`, night `#4a5069`.

A few drawings use a lighter or darker shade of one of these, such as `#fbf1dc` for
map paper, `#3d4257` for a night floor and `#5a5a5a` for black felt and hair.

## Adding a template

Add a scene to `templates-a.ts` or `templates-b.ts`. Boxes are `[x, y, w, h, style, rotation]`
in pixels. Use `INK` on white or pale areas, `TAG` for small labels, and no style over
busy or dark areas. Then check `boxes-N.png` from `sheets.ts` before you rebuild.
