# SEEDS OF LOVE

A short text-based game with pixel art. Static site, hosted on a Cloudflare Worker.

> You are the GREEN MAN. You live in Valley, where farming the commercial seed is all that's left. When you find free seed, will you sell it for a better life or grow it and take control of your own destiny?

Story and world: see `STORY.md`.

## Structure

```
wrangler.jsonc          Cloudflare Worker config (serves ./public as static assets)
package.json            dev and deploy scripts (wrangler)
public/
  index.html            the three screens: splash, game, ending
  404.html              not-found page
  _headers              cache rules for images and audio
  css/theme.css         ALL colours (green, yellow and the roles that use them) and the font
  css/style.css         layout and components (uses the colours from theme.css)
  js/story.js           ALL game content: scenes, endings, images, audio
  js/main.js            screen flow, text markup, tooltips, illustrations
  js/audio.js           looped ambient audio with crossfades
  img/                  pixel art
  audio/                ambient tracks (see audio/README.md)
```

To write the game, you should only need to edit `public/js/story.js` and add files to `img/` and `audio/`. To change colours, edit `public/css/theme.css`.

## Flow

1. **Splash:** title, tagline, [BEGIN]. The click also unlocks audio (browsers block sound until the player interacts).
2. **Game:** each scene shows an image (with an optional blended overlay), text and options.
3. **Ending:** title, image, text, [PLAY AGAIN] back to the splash (endings A, B, C).
4. **Final screen (scene 12):** the images in `finalSlides` fade from one to the next, with "Thank You for Playing!", [PLAY AGAIN] and [ACKNOWLEDGEMENTS]. An option with `final: true` leads here.
5. **Acknowledgements:** reached from the splash or the final screen; its content is `acknowledgements` in `story.js`.

## Writing scenes

The full reference is at the top of `public/js/story.js`. In short:

```js
"scene-id": {
  image: "commercialMountain",               // key from `images`
  ambient: "wind",                           // key from `audio`, or null
  text: [
    "One paragraph per string.",
    "A {keyword} is yellow; its tooltip comes from `glossary`.",
    "A {keyword|tooltip text} has its tooltip written inline.",
    "[[You can hear the distant thunder.|thunder]] is a green action in the text.",
  ],
  actions: {
    thunder: { effect: { type: "flash", image: "commercialMountainThunder", sfx: "thunder" } },
    pry:     { once: true, reveal: ["Oh, it's a {letter}."], showChoices: true },
  },
  choicesHidden: true,                       // optional: wait for an action with showChoices
  choices: [
    { label: "Head in.", next: "another-scene" },
    { label: "Look around.", reveal: ["Extra text."] },       // adds text, then disappears
    { label: "Sit and daydream.", reveal: ["..."], moment: true },  // text alone, centred; other options centred below
    { id: "climb", label: "Climb.", steps: ["...", "..."], dim: true },  // one line per click, picture darkens
    { label: "Continue.", requires: "climb", ending: "ending-id" },      // appears after "climb" is finished
    { label: "The end.", ending: "ending-id" },
  ],
},
```

Glossary entries (`glossary` in `story.js`) give each keyword its tooltip and, optionally, an illustration that opens on click. An entry with `action` runs that scene action when the keyword is clicked (after its illustration closes, if it has one). Keywords with an illustration show no tooltip and always pulse; a keyword with no `tip` shows no tooltip either. Scene 1 uses this for the incubator (closing it brings up the rest of the scene) and for *thunder* (each click makes lightning); scene 3 uses it for the letter.

A scene with `moment: true` is text alone on a black screen. A scene with `fadeToBlack: true` slowly fades its picture to black after the last line, then shows its options (scene 9). An option with `hideAfter: "id"` disappears once option `id` has been used (scene 3 hides [Submit mother's seed.] after [Think about it.]).

The picture stays fixed at the top; when the text is longer than the space below it, only the text box scrolls, following the newest line while typing.

All text is typed out, with a longer pause between paragraphs; options appear once typing ends. Clicking the page or pressing Space or Enter shows the rest at once. Speeds are set at the top of the Typewriter section in `public/js/main.js` (`TYPE_MS`, `PARAGRAPH_PAUSE_MS`, `START_DELAY_MS`). Players whose device asks for reduced motion get the text at once.

Controls: mouse or touch; number keys 1 to 9 pick options; Escape closes an illustration.

## Images

All artwork is in `public/img/` and listed in the `images` map in `story.js`:

| Key | File |
|-----|------|
| `commercialMountain` | `commercial_mountain.png` |
| `commercialMountainThunder` | `commercial_mountain_thunder.png` |
| `commercialHouse` | `commercial_house.webp` |
| `commercialInterior` | `commercial_interior.png` |
| `commercialHouseWinter` | `commercial_house_winter.webp` |
| `mountainPeople` | `mountain_people.webp` |
| `mountainPeopleDusk` | `mountain_people_dusk.png` |
| `freeMountain` | `free_mountain.png` |
| `freeHouse` | `free_house.webp` |
| `forestGrave` | `forest_grave.png` |
| `commercialSnowMountain` | `commercial_snow_mountain.png` |
| `snowMountainTrees` | `snow_mountain_trees.webp` |
| illustration `incubator` | `incubator.webp` |
| illustration `letter` | `letter.webp` |

`landscape-gray.png`, `landscape-green.png`, `incubator.png` and `letter.png` are the earlier versions, still used by the poster mockups in `poster/`.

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
