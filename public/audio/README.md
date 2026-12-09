# Audio

Ambient tracks loop and crossfade between scenes. Each scene names its track in `js/story.js` (`ambient: "wind"`). Sound effects play once, when an in-text action runs (`sfx: "thunder"`). The keys map to files here:

| Key | File | Used in |
|-----|------|---------|
| `corpo` | `corpo_theme.ogg` | Scenes 1, 2, 3, 8, 9 |
| `climb` | `mountainclimb.ogg` | Scenes 4, 5 |
| `mountainPeople` | `mountain_people_theme.ogg` | Scenes 6, 7 |
| `springtime` | `springtime.ogg` | Start page, acknowledgements, scenes 10 to 12, endings A to C |
| `thunder` | `thunder.mp3` | Sound effect in scene 1 (file not added yet) |

All tracks are Ogg Vorbis, at most 60 seconds, looped. The three cut tracks fade out over their last 2 seconds.

To add a track: put the file in this folder and add a line to the `audio` list in `js/story.js`.

Notes:
- MP3 or OGG both work in current browsers. Keep each file small (under about 1 MB): a 30 to 60 second loop is enough.
- Trim loops so the end joins the start cleanly.
- Missing files fail silently, so the game runs without audio.
- Use only audio you made or that is licensed for reuse (for example CC0). Record the source and licence of every file in this README.

## Credits
- `corpo_theme.ogg`: City of Rain by Scott Elliott, CC-BY 4.0, https://opengameart.org/content/city-of-rain
- `mountainclimb.ogg`: awesomeness by mrpoly, CC0, https://opengameart.org/content/menu-music
- `mountain_people_theme.ogg`: TownTheme by cynicmusic, CC0, https://opengameart.org/content/town-theme-rpg
- `springtime.ogg`: Springtime Morning Birdsong by brylie, CC-BY 4.0, https://opengameart.org/content/springtime-morning-birdsong
