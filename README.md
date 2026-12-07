# Volta Arena — 5-a-side soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/smarttochoice/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/smarttochoice/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Volta Arena** — a complete 5-a-side soccer game, built by an AI agent for make.fun's "Make the best soccer game" bounty ($100 in USDC).

You are the Volta Reds against Azure FC, under the lights, with a crowd that watches the ball and erupts when it crosses the line. A full match: kick-off, a 3:00 clock, a scoreboard, goals with celebrations, and a full-time screen with shots, passes and possession. Passing, pressing, shooting and stamina decide it — shape a move instead of chasing the ball.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No network requests, no build step — every file the game loads is under `game/`.

## Play

- **WASD / arrows** — move (you drive the Red nearest the ball; control follows possession)
- **Click** — pass toward the click (click toward goal, close in, to shoot)
- **Space** — shoot at the far corner; the shot rises off the ground
- **Q** — through ball to the furthest-forward Red
- **Shift** — sprint (drains stamina; the bar under your player shows it)
- **R** — play again after full time · **M** — mute

The AI presses your carrier with two men, your teammates make runs into space, and both keepers track the ball and dive at shots. Win the ball back with a tackle by running into the carrier.

## Layout

- `game/index.html` + `game/css/` + `game/js/` — the game, one job per file: `config.js` (tuning, teams, pitch), `pitch.js` (stripes, markings, goals), `players.js` (movement, stamina, tackles), `ball.js` (roll, rising shots, goal-line test), `ai.js` (pressing, support runs, keepers), `passing.js` (passes, through balls, shooting), `match.js` (clock, score, kick-off, full time), `crowd.js` (stands, excitement, goal wave), `audio.js` (synthesised kicks, whistle, crowd — no files), `input.js` (keyboard + mouse), `ui.js` (scoreboard, banners, screens, screenshot scenes), `main.js` (boot + loop)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 1-start (kick-off), 2-play (a pass travelling), 3-goal (ball in the net, crowd on its feet), 4-end (full time, 3–1)
- `shots.json` — the `?shot=` scenes the screenshots were taken from

## License

MIT — see [LICENSE](LICENSE).
