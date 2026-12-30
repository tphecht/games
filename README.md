# Games for Violet, Freya and Felix

The site at https://games.tylerhecht.com. Plain web pages with no build step, hosted by a Cloudflare Worker.

- `index.html`: landing page
- `violet/`, `freya/`, `felix/`: each child's page, with one folder per game inside
- `art/`: Freya's characters, the shared page styles, and `violet.css` and `felix.css` for the look of Violet's and Felix's pages
- `violet/look/`: the creatures, scenes and fonts for everything of Violet's
- `shared/progress.js`: loads and saves progress for every game (usage is at the top of the file)
- `worker/index.js`: stores progress online under each child's secret word
- `freya/house/`: Rainbow House is built on the files of `violet/wildhearth/`, so after changing those run `node freya/house/check.mjs` too
- `felix/dino-chomp/`: Dino Chomp also uses the 3D library in `violet/wildhearth/lib/`. The rules are in `play.js`; after changing them run `node felix/dino-chomp/check.mjs`
- `violet/untamed/`: Untamed, the wild animal game. The rules are in `life.js`, `wild.js` and `kin.js`; after changing them run `node violet/untamed/check.mjs`. The animals, textures and land are made by the programs in `studio/`
- `violet/serpent-hollow/`: Serpent Hollow, the first-person snake breeding game. The rules are in `house.js`, `gene.js` and `species.js`; after changing them run `node violet/serpent-hollow/check.mjs`. It uses the 3D library, shapes and people in `violet/wildhearth/`. Textures are made by the program in `studio/`
- `adult/`: a private page behind a password. Its content is encrypted in `adult/files/`; `worker/adult.js` holds the lock. Not linked from anywhere, and please keep it that way
- `worker/drawings.js`: stores drawings the same way, for `freya/drawing/`

To add a game, put it in its own folder under `violet/`, `freya/` or `felix/`, then copy the game card in that child's `index.html`.

To run it on a computer: `npx wrangler dev`

To put it online: push to `main`. Cloudflare deploys it, and the result shows as the "Workers Builds" check on the commit. The GitHub Pages copy cannot save progress online.
