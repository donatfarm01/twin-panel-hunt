# Twin Panel Hunt

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/donatfarm01/twin-panel-hunt/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/donatfarm01/twin-panel-hunt/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game across six hand-built, procedurally painted
scenes: a harbor at dawn, a market, a forest camp, a night fair, a desert
oasis and a snow village. Every picture is drawn with canvas paths at
runtime — no image assets — and the twin panel hides planted differences:
colour swaps, missing objects, moved objects, size changes and extras.

Built for the [make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## How to play

- Click a difference on either picture; a green ring marks it on both.
- The counter and progress dots track how many remain.
- Fast consecutive finds build a combo multiplier up to x8.
- Wrong clicks cost 5 seconds and 25 points.
- Three hints per level ring one hiding spot, at a score cost.
- Finish before the timer bar empties for a time bonus and up to 3 stars.
- Later scenes hide more, subtler differences (5 up to 10).

Keys: `H` hint, `R` restart, `M` level map.

## Run it

Static files, no build step and no network requests:

```sh
node serve.ts   # then open http://localhost:8080
```

Or hand the entry in exactly as the grader runs it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page shell and storybook styling
- `game/src/scenes.js` — the six scenes and the difference planter
- `game/src/paint.js` — procedural canvas painter for every object
- `game/src/game.js` — state, input, timer, combo, hints and overlays
- `main.ts` — copies `game/` and `screenshots/` to `/output`, writes the dossier
- `screenshots/` — four renders of the game mid-hunt

## License

MIT — see [LICENSE](LICENSE).
