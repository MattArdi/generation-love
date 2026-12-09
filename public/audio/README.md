# Audio

Ambient tracks loop and crossfade between scenes. Each scene names its track in `js/story.js` (`ambient: "birdsong"`). The keys map to files here:

| Key | File | Used in |
|-----|------|---------|
| `wind` | `wind.mp3` | The gray valley |
| `hum` | `incubator-hum.mp3` | Scenes at the incubator, the surrender ending |
| `birdsong` | `birdsong.mp3` | The crossing, the Library, the return ending |

To add a track: put the file in this folder and add a line to the `audio` list in `js/story.js`.

Notes:
- MP3 or OGG both work in current browsers. Keep each file small (under about 1 MB): a 30 to 60 second loop is enough.
- Trim loops so the end joins the start cleanly.
- Missing files fail silently, so the game runs without audio.
- Use only audio you made or that is licensed for reuse (for example CC0). Record the source and licence of every file in this README.

## Credits
(none yet)
