# Turkey Run — Escape Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/arefki/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/arefki/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey is about to become Thanksgiving dinner. Run.

**Turkey Run** is a side-scrolling runner in plain HTML5 canvas: the turkey sprints
through a farmyard at dusk while the farmer chases it from behind. Jump the oven,
the fences and the rolling carving knife; slide under the washing line; grab corn,
pumpkins and the rare golden feather to buy a little more room behind you. Three
lives. Reach the farm gate at 800&nbsp;m and you are free — get caught and you are
dinner.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser. No build step, no network:
the game is static files under `game/`, and its sounds are synthesised with WebAudio.

## Controls

| Key | Action |
| --- | --- |
| Space / ↑ / click | Jump (also starts and restarts) |
| ↓ / S | Slide under the washing line |
| P | Pause |
| R | Restart |
| M | Sound on / off |

## How it is built

- `game/index.html` + `game/style.css` — the page around the canvas.
- `game/src/config.js` — every tuning number in one place.
- `game/src/random.js` — a seeded random source, so `?seed=N` replays a run.
- `game/src/input.js` — keyboard, mouse and touch, read as actions.
- `game/src/audio.js` — all sounds synthesised with WebAudio, no audio files.
- `game/src/world.js` — the run itself: physics, hazards, pickups, the farmer.
- `game/src/render.js` — the dusk farmyard, the turkey, the farmer, the screens.
- `game/src/shots.js` — deterministic scenes for screenshots (`?shot=start|play|danger|caught|escaped`).
- `game/src/main.js` — boot and the one fixed-step loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game in a browser (play, title, the
  farmer closing in, caught).

## Entered on [make.fun](https://make.fun/?ref=v4nm4nhq&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards
