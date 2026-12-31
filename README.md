# Frame by Frame

The portfolio of **Ved Mangukiya**: QA tester at Invica Infotech, FY BBA student under GTU, designer, editor and frontend builder in Surat.

Live: **https://portfolio-cv-ved-mangukiya.vercel.app**

It plays like a three-minute film. A film leader counts down inside a camera lens, a velvet curtain opens on a dark room, and seven scenes move from lamplight to drafting paper to a screening room and back to one last desk lamp. On the way a mountain is carved, a torch falls on its cable and plugs itself in, a parcel is unpacked from the inside, and small workers keep repairing the page. One brass loupe travels through all of it. Scroll back and everything runs backwards.

**Play Experience** (or `M`) lets the site play itself, with play, pause, speed and exit.

Fifty designs hang on the site: twelve on the main page, all fifty in the vault. Any of them can be opened, zoomed to full size, and laid under tracing paper that draws the grid and proportions it was built on.

| Key | What it does | Key | What it does |
| --- | --- | --- | --- |
| `1`–`7` | go to a scene | `V` | open the 50-design vault |
| `L` | torch, or room lights on | `G` | English / ગુજરાતી |
| `S` | sound on or off | `P` | print the four-page CV |
| `X` | draw the framework (inside a design) | `Z` | zoom (inside a design) |
| `M` | play the film (movie mode) | `Space`, `Esc` | pause and leave the film |

## Run it

Node.js 20 or newer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # static site in dist/
npm run preview   # serve dist/ on http://localhost:4173
```

React, Three.js and one icon set. No CSS framework, no animation library, no trackers, no backend. Scrolling is the browser's own.

## Where things are

```
src/App.jsx                    the running order of the scenes
src/components/acts/           one component per scene
src/components/stage/          curtains, torch, dust, lamp, ruler, stamp, pencil marks, the loupe, the workers
src/components/scene/          the 3D lens
src/components/shell/          navigation and movie mode
src/stage/scrub.js             one clock for every scene that is moved by the scroll
src/stage/film.js              plays pictures that were rendered beforehand, forwards and backwards
src/components/vault/, viewer/ the light table, the design viewer, zoom and framework overlay
src/components/sections/PrintCV.jsx, src/styles/print.css   the printed CV
src/config/portfolioData.js    every fact: job, study, films, tools, links, repos
src/config/designs/            design data, generated; do not edit by hand
src/utils/feedbackEngine.js    all sounds, synthesised in the browser; there are no audio files
public/portfolio/              pictures

tools/                         never shipped to visitors
tools/design-studio/           the designs: templates, records, photo credits, renderer, checks
tools/render3d/                the photo studio for the 3D props: models, light, materials, many exposures a frame
tools/qa/, tools/perf/         checks of the finished site, speed tests
tools/desk/, tools/numerals/   how the desk at the end and the five big numerals were made
tools/fonts.sh, tools/lettering.py, tools/lens-drawing.mjs, tools/og.mjs
                               how the fonts were cut, the name was set, the lens was drawn, the share picture was made
```

## Change something

**A fact, a link, a film, a tool.** Edit `src/config/portfolioData.js`. The site and the printed CV both read it. Text shown to visitors has an `en` and a `gu` version, so change both.

**A design.** Each one has its own record in `tools/design-studio/meta/<id>.json`, the Gujarati of its case study in `tools/design-studio/gu/<id>.json` and, for the concept pieces made here, its source in `tools/design-studio/templates/<id>/`. Then:

```bash
cd tools && npm install && cd ..                       # once
node tools/design-studio/render.mjs <id> --final       # draw it again
node tools/design-studio/verify.mjs <id>               # check pictures, copy and credits
node tools/design-studio/build-data.mjs                # update the site's data
```

The strongest pieces hang on the main page. Which ones, and in what order, is the `REELS` list in `src/components/acts/screening/works.js`. Everything is in the vault.

**A 3D prop.** The loupe, the torch, the mountain and the workers are modelled in `tools/render3d/scenes/`. They are photographed once and the site only plays the pictures, so they look the same on a phone and on a computer without a graphics chip. The loupe and the torch are Three.js scenes, taken in a browser. The workers and the mountain have a small renderer of their own, which is much faster:

```bash
node tools/render3d/render.mjs loupe --look 0,10,20             # a quick contact sheet
node tools/render3d/render.mjs loupe --write                    # every frame, into public/portfolio/stage/
node tools/render3d/scenes/crew-print.mjs rope,paint            # the sheets of two workers
node tools/render3d/scenes/mountain.mjs --write                 # the mountain, wide and tall
```

`tools/design-studio/README.md` explains the studio, including how photos are found and credited. Six pieces are client work and are marked so. Everything else is a self-initiated concept, and the brands in it are invented.

## Check it

Build and serve the site (`npm run build && npm run preview`), then in a second terminal:

```bash
node tools/qa/flows.mjs                 # vault, viewer, links, keys, language, print, cards, movie mode, pinned scenes, phone, reduced motion
node tools/qa/print.mjs --lang en       # the CV as a PDF: page count, overflow, missing pictures
node tools/perf/scroll-bench.mjs --url http://localhost:4173/
```

They use the Chrome installed on the computer. Run the scroll test with nothing else open, or the numbers mean little.

## Print the CV

Press `P`, or use the print button. Four A4 pages, English or Gujarati, whichever the site is set to. In the print window choose A4, margins **None** and background graphics **on**.

## Publish it

Vercel builds the `main` branch: framework preset Vite, build command `npm run build`, output `dist`. `vercel.json` sets how long browsers keep the pictures and scripts. Paths are relative, so `dist/` also works on any static host. If the address changes, update `links.site` in `portfolioData.js`, the address in `index.html`, and the two QR codes in `src/components/print/qr.js`.

## Credits and licences

- Photos in the concept pieces come from Unsplash, Wikimedia Commons, The Met and NASA. They are listed with author, licence and source page in `tools/design-studio/sources.json`, and beside the design in the viewer. Seven older concepts (Aurex, Vastu & Void, NexaGrid, Soléa, Kinetic Form, Terra & Roast, Aura) use photos from Pexels, whose photographers were not written down at the time.
- Archivo, IBM Plex Mono and Noto Sans Gujarati are used under the SIL Open Font License 1.1 (`src/assets/fonts/OFL.txt`).
- Company, university and product logos belong to their owners and appear only to name the place or tool.
- The code is under the MIT licence (`LICENSE`). The designs, films, photos and texts are not part of it: they are Ved's own work, made for the clients named, or belong to the people credited. Please ask before reusing them. One exception: the Monolith 04 poster contains a photo under CC BY-SA 2.0 fr and is therefore shared under that licence.
