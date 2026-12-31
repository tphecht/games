# Games for Violet, Freya, Felix and Tyler

The site at https://games.tylerhecht.com. Plain web pages with no build step, hosted by a Cloudflare Worker.

- `index.html`: landing page
- `violet/`, `freya/`, `felix/`, `tyler/`: each person's page, with one folder per game inside
- `art/`: Freya's characters, the shared page styles, and `violet.css`, `felix.css` and `tyler.css` for the look of their pages
- `violet/look/`: the creatures, scenes and fonts for everything of Violet's
- `shared/progress.js`: loads and saves progress for every game (usage is at the top of the file)
- `worker/index.js`: stores progress online under each child's secret word
- `freya/house/`: Rainbow House is built on the files of `violet/wildhearth/`, so after changing those run `node freya/house/check.mjs` too
- `felix/dino-chomp/`: Dino Chomp also uses the 3D library in `violet/wildhearth/lib/`. The rules are in `play.js`; after changing them run `node felix/dino-chomp/check.mjs`
- `violet/untamed/`: Untamed, the wild animal game. The rules are in `life.js`, `wild.js` and `kin.js`; after changing them run `node violet/untamed/check.mjs`. The animals, textures and land are made by the programs in `studio/`
- `violet/serpent-hollow/`: Serpent Hollow, the first-person snake breeding game. The rules are in `house.js`, `gene.js` and `species.js`; after changing them run `node violet/serpent-hollow/check.mjs`. It uses the 3D library, shapes and people in `violet/wildhearth/`. Textures are made by the program in `studio/`
- `tyler/kitbash/`: Kitbash, the drafting game for one to six people online. Rules and numbers, no browser needed: `units.js` (characters and factions), `parts.js` (shop parts and paint), `fields.js` (battlefields), `army.js` (merging, bonuses), `draft.js` (packs and how the computers choose), `table.js` (a whole game, round by round) and `fight.js`. After changing them run `node tyler/kitbash/check.mjs`, which plays whole games and lists what is too strong or too weak. After changing a character or part, run `check.mjs worth` first (it teaches the computers what each is worth) and `check.mjs spar` last (it renews the practice armies). `worker/kitbash.js` runs the live tables. The miniatures are made in `models.js` and their attacks in `moves.js`, with the shapes and 3D library of `violet/wildhearth/` The miniatures (`minis.bin`) are sculpted by the programs in `studio/`, which is not put online: `npm i --no-save meshoptimizer`, then `node tyler/kitbash/studio/bake.mjs` (or `bake.mjs knight` for only some).
- `adult/`: a private page behind a password. Its content is encrypted in `adult/files/`; `worker/adult.js` holds the lock. Not linked from anywhere, and please keep it that way
- `worker/drawings.js`: stores drawings the same way, for `freya/drawing/`

To add a game, put it in its own folder under `violet/`, `freya/`, `felix/` or `tyler/`, then copy the game card in that person's `index.html`.

To run it on a computer: `npx wrangler dev`

To put it online: push to `main`. Cloudflare deploys it, and the result shows as the "Workers Builds" check on the commit. The GitHub Pages copy cannot save progress online.
