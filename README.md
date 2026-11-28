# gobble-run-turkey-escape-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kaizenai-mentor/gobble-run-turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kaizenai-mentor/gobble-run-turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run** — a turkey escape game. Thanksgiving is coming, the farmer is behind you, the oven is hot, and the forest is 3,000 m away. Run.

You are a turkey escaping becoming Thanksgiving dinner. Sprint through the farmyard, past the kitchen with its ovens and flying carving knives, and into the forest — dodging fences, hay bales, ovens and knife racks, eating corn to slow the farmer down. Three stumbles and the farmer catches you; cover 3,000 m and you escape.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` from any static server. The game is plain static files under `game/` — no build step, no network requests, no libraries. Keyboard and mouse: Space / ↑ / click to jump, ↓ / S to duck, Shift for a burst of speed, P to pause, M to mute. Sound is synthesized with WebAudio.

## How it plays

- **Title screen** with the rules, then a run with a HUD of score, distance, lives (feathers) and an escape progress bar.
- **Three stages** that get faster and meaner: the Farmyard, the Kitchen (ovens, thrown carving knives), the Forest.
- **The farmer chases** from behind — every stumble brings him closer, every corn kernel eaten pushes him back.
- **End screen** for caught or escaped, with a restart. Best score is kept in the browser.

## Files

- `game/` — the playable game (Canvas 2D, procedural art, WebAudio sound)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` and writes `dossier.json`
- `screenshots/` — 4 real renders of the game's own code (title, farmyard, kitchen, escaped)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=f7r3qsj8&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
