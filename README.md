# GENERATION LOVE

A short text-based game with pixel art. Static site, hosted on a Cloudflare Worker.

> A letter from his mother holds the only seeds in the valley that don't need permission to grow.

Story and world: see `STORY.md`.

## Structure

```
wrangler.jsonc          Cloudflare Worker config (serves ./public as static assets)
package.json            dev and deploy scripts (wrangler)
public/
  index.html            the three screens: splash, game, ending
  404.html              not-found page
  _headers              cache rules for images and audio
  css/style.css         all styling (one font: VT323)
  js/story.js           ALL game content: scenes, endings, images, audio
  js/main.js            screen flow, text markup, tooltips, illustrations
  js/audio.js           looped ambient audio with crossfades
  img/                  pixel art
  audio/                ambient tracks (see audio/README.md)
```

To write the game, you should only need to edit `public/js/story.js` and add files to `img/` and `audio/`.

## Flow

1. **Splash:** title, tagline, [BEGIN]. The click also unlocks audio (browsers block sound until the player interacts).
2. **Game:** each scene shows an image (with an optional blended overlay), text and options.
3. **Ending:** title, image, text, [PLAY AGAIN] back to the splash.

## Writing scenes

Each scene in `story.js`:

```js
"scene-id": {
  image: "gray",                              // key from `images`
  overlay: { image: "green", opacity: 0.25 }, // optional blend on top
  ambient: "wind",                            // key from `audio`, or null
  text: [
    "One paragraph per string.",
    "A {keyword|tooltip text} is yellow and shows a tooltip on hover.",
    "A {keyword|tooltip text|letter} also opens the `letter` illustration on click.",
  ],
  choices: [
    { label: "OPTION 1", next: "another-scene" },
    { label: "OPTION 2", ending: "ending-id" },
  ],
},
```

Endings use the same fields plus `title`, without `choices`.

Controls: mouse or touch; number keys 1 to 9 pick options; Escape closes an illustration. Keywords with an illustration are marked with a small `*`.

## Run locally

```bash
npm install
```

```bash
npm run dev
```

Then open the address wrangler prints (usually http://localhost:8787).

Without installing anything, any static server works for quick checks:

```bash
python3 -m http.server 8000 --directory public
```

## Deploy to Cloudflare

Option A, from your machine:

```bash
npx wrangler login
```

```bash
npm run deploy
```

Option B, from GitHub: in the Cloudflare dashboard, go to Workers & Pages, create a Worker, choose "Import a repository", and select this repository. Cloudflare reads `wrangler.jsonc` and redeploys on every push.

The Worker has no server code: `wrangler.jsonc` points `assets.directory` at `./public`, and Cloudflare serves those files directly.

## Font

VT323 by Peter Hull, loaded from Google Fonts (SIL Open Font License).
