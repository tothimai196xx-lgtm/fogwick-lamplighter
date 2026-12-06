# The Last Lamplighter of Fogwick

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tothimai196xx-lgtm/fogwick-lamplighter/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tothimai196xx-lgtm/fogwick-lamplighter/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point-and-click mystery for the [make.fun](https://make.fun/c/best-point-and-click-game-20261206-2000)
best point and click game bounty. You are Wren, the last lamplighter's apprentice, on the one night
Fogwick's great Harbour Lamp must burn again — or the night ship will run onto the rocks.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
python3 -m http.server --directory game
```

Click to walk and to use things. Click an object in your pockets, then click the world to use it.
Right-click puts an object away. Arrow keys walk, Space advances a conversation.

## The game

- **One themed world:** the foggy canal town of Fogwick — Tobin's workshop, the quay, the Harbour Lamp.
- **One named mechanic:** the **Wick-and-Flame Chain** — three quay lamps (Gull, Bell, Salt) must be lit
  in the order of the lamplighters' rhyme. Light one out of order and the chain breaks; every lamp sulks dark again.
- **Story-driven puzzles (5, chained):** oil the stuck drawer, earn the Storm Lantern from Old Tobin,
  find Bram's lost fishhook, light the chain, and fit a dry wick to the great lamp.
- **An NPC who remembers:** Tobin and Bram the ferryman answer differently after every lamp you light
  and every favour you do.
- **Two endings:** light the Harbour Lamp — or light it with the Silver Wick for the silver ending.
- **Feel:** Wren walks to what you click before acting, the cursor names its verb, and every wrong use
  explains itself instead of failing silently. Sounds are synthesized live with WebAudio.
- **Art:** every background, character and object is drawn in code on canvas — no image files, no network.

## Layout

- `game/` — the game: `index.html`, `style.css`, `src/main.js` (loop + chrome), `src/state.js`,
  `src/scenes.js` (the three places), `src/paint.js` (the art), `src/dialogue.js` (the words),
  `src/puzzles.js` (the rules), `src/inventory.js`, `src/input.js`, `src/audio.js`, `src/shots.js`.
- `screenshots/` — four real renders of the game in a browser (cover first).
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
