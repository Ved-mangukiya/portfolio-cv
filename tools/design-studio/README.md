# Design studio

Every concept piece in the archive is a hand-written HTML/CSS/SVG composition, rendered in Chrome.
Nothing here ships to visitors except the pictures it writes into `public/portfolio/`.

```
templates/<id>/main.html      the board shown on the site
templates/<id>/p1.html …      extra pages, spreads or slides (optional)
meta/<id>.json                title, copy (EN + Gujarati), case study, framework geometry
gu/<id>.json                  the case study and the words of the framework in Gujarati
sources/<id>.json             photo credits, written by photo.mjs
photos/<id>/                  downloaded photos (not in git; `photo.mjs restore` fetches them again)
```

Run everything from the repository root.

## Find and keep a photo

```
node tools/design-studio/photo.mjs search commons "wet street night"      # freely licensed only
node tools/design-studio/photo.mjs search commons "espresso" --unsplash   # CC0 Unsplash collection
node tools/design-studio/photo.mjs search met "botanical drawing"         # Met Museum, CC0
node tools/design-studio/photo.mjs search nasa "AS08-14-2383"             # NASA, public domain
```

Each search writes one numbered contact sheet. Look at it, then keep the one you want:

```
node tools/design-studio/photo.mjs get commons-wet-street-night#4 --design my-poster --as street
node tools/design-studio/photo.mjs drop --design my-poster --as street    # changed your mind
```

`get` prints the path to use in a template. Short, plain queries work best (one to three words).

## Render

```
node tools/design-studio/render.mjs my-poster            # draft previews + lint
node tools/design-studio/render.mjs my-poster p2         # one page
node tools/design-studio/render.mjs my-poster --xray     # draft with the framework drawn on it
node tools/design-studio/render.mjs my-poster --final    # masters, WebP and thumbnail for the site
```

Each template states its size with `<meta name="board" content="1600x1000">`.
Fonts: any Google Fonts `<link>` (cached on disk). All other network requests are blocked.
Asynchronous drawings set `window.__ready = false` first and `window.__ready = true` when done.

The lint report lists broken images, fonts that fell back, text that runs off the board, is clipped,
overlaps other text or is too small. When something is deliberate, mark the element:
`data-bleed`, `data-overlap` or `data-micro`.

## Check and publish

```
node tools/design-studio/verify.mjs my-poster     # one design
node tools/design-studio/verify.mjs --all         # all 50, plus sources.json and the contact sheet
node tools/design-studio/gujarati.mjs             # compare every Gujarati case study with the English
node tools/design-studio/gujarati.mjs --sheet my-poster   # the English to translate, in the shape gu/<id>.json must have
node tools/design-studio/build-data.mjs           # regenerate src/config/designs/
```
