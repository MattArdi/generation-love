# Audio

Ambient tracks loop and crossfade between scenes. Each scene names its track in `js/story.js` (`ambient: "wind"`). Sound effects play once, when an in-text action runs (`sfx: "thunder"`). The keys map to files here:

| Key | File | Type | Used in |
|-----|------|------|---------|
| `wind` | `wind.mp3` | loop | Scene 1 (Auntie Mollie), scene 2 (the porch) |
| `rain` | `rain.mp3` | loop | Scene 3 (the house), the placeholder ending |
| `thunder` | `thunder.mp3` | effect | Scene 1, [You can hear the distant thunder.] |
| `birdsong` | `birdsong.mp3` | loop | Not used yet (the free land) |
| `hum` | `incubator-hum.mp3` | loop | Not used yet |

To add a track: put the file in this folder and add a line to the `audio` list in `js/story.js`.

Notes:
- MP3 or OGG both work in current browsers. Keep each file small (under about 1 MB): a 30 to 60 second loop is enough.
- Trim loops so the end joins the start cleanly.
- Missing files fail silently, so the game runs without audio.
- Use only audio you made or that is licensed for reuse (for example CC0). Record the source and licence of every file in this README.

## Credits
(none yet)
