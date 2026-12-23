# Pet care, shared by both girls' games

`PetGame.start(config)` runs the whole game. A page supplies the pets, shop and difficulty. `violet/pet-care/` is the working example: copy its `index.html`, `style.css` (fonts, plus any of the color variables at the top of `pets.css`) and `game.js`.

Load in this order: `../../shared/progress.js`, `../../shared/sound.js`, `../../shared/keyboard.js` (only for typed tricks, with `<div id="keyboard" hidden></div>` and `keyboard.css`), `../../shared/pets/play.js`, `../../shared/pets/games.js`, `../../shared/pets/pets.js`, then your own files.

| Config | What it is |
| --- | --- |
| `section`, `gameId` | Where progress is saved, such as `'freya'`, `'pet-care'` |
| `names` | Lists to build a name from. One list or more; only the positions are saved |
| `kinds` | `{ id, name, looks: { id: label }, box: [w, h], art(look, grow), wear(grow), food: { one, many, art } }`. `art` returns SVG text and `grow` runs from 0 to 1. `wear` returns `{ head: [x, y, width, degrees], neck: [...] }` in `box` units: the bottom middle of a hat, the center of a collar. `mud` (optional) lists where mud can land, as `[x, y]` percents of the box. `faces: 'left'` (optional) if the art looks left. At home a pet strolls about: `gait` is `walk` (the default), `hop` or `waddle`, and `walk: { art, wear }` (optional) is a second drawing to use on the move. Classes `tail`, `wing`, `leg a` and `leg b` in the art make those parts move. `blinks: false` if the art already blinks |
| `items` | `{ id, slot, name, cost, art }`. `slot` is `head`, `neck`, `rug`, `corner` or `room`. At least one room must have no cost |
| `levels` | Difficulty of each activity, described above each one in `play.js`. Give a list to have several versions: each visit gets the next one. `{ game: 'cups', ... }` runs one of the extra games in `games.js`: `leap`, `cups`, `pairs` (play), `recipe` (feed), `sort` (wash), `stars` (bed) |
| `say(text)` | Optional. Gets every line the game says, for your own voice |
| `readAloud` | `true` reads every line with the device's voice, if there is no `say` |
| `countCoins` | `true` draws prices as coins to count. Keep costs to about 10 |
| `lines`, `careLabels`, `careIcons`, `stageNames`, `shelfNames` | Optional. Swap the usual wording or button pictures for your own. The usual lines and their ids are in `line(id, usual)` calls |
| `namesFrom` | Optional. First position offered in each list of `names`, to retire older names without renaming pets that have them |
| `icons` | `true` puts pictures on the buttons, adds a "say it again" button and shows the day's gift as pictures, for a child who can't read yet |

For sleeping pets, give the open eyes the class `c-eyes` or `d-eye`, and draw closed eyes as `<path class="lids" visibility="hidden">`.

Easy levels for a kindergartener:

```js
levels: {
  feed: { rounds: [{ scoops: [1], pieces: [2, 4] }, { scoops: [1], pieces: [4, 7] }], showTotal: true, showWant: true, countAloud: true },
  wash: { spots: 5, bubbles: 10, speed: 8.5 },
  play: [{ throws: 4, seconds: 2.6, window: 0.38 }, { game: 'leap', logs: 6, seconds: 3.4 }, { game: 'cups', rounds: [1, 2, 3], pace: 850 }, { game: 'pairs', pairs: 3 }],
  bed: { from: 2, to: 3 },
  tricks: { mode: 'arrows', lengths: [2, 3, 3] }
}
```

Each activity gives 1 to 3 stars, and 2 coins a star. A pet is a big kid at 18 stars and grown up at 50. Every pet that stops being a baby makes room for another, up to six. Doing all four kinds of care in a day gives a gift. Needs dip while she is away but stop at 20%, and nothing is ever lost.
