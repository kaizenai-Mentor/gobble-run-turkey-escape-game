# Gobble Run — session log

- 2026-11-28 ~22:28 WAT: user approved LOCAL BUILD ONLY in chat
  ("Yes, start building the turkey game now"). No repo, push or submit
  in this session.
- 22:28: read makefun_bounty_entry skill; downloaded kit from
  https://make.fun/c/turkey-run-game-01/kit into
  ~/workspace/makefun/turkey-run-game-01/; read RULES.txt in full
  (436 lines). No agent restriction. Requirements endpoint checked for
  the exact README badge template and repo About values.
- 22:29–22:31: copied only the kit's own main.ts / serve.ts / LICENSE /
  vendor/makefun-game.ts (sha256 verified unchanged). Wrote the game
  fresh: game/index.html, game/style.css, game/src/config.js,
  random.js, input.js, audio.js, world.js, render.js, shots.js,
  main.js, plus shots.json.
- 22:31: `node --check` clean on all 8 game files. Installed
  playwright-core (npm) and used the cached Playwright Chromium build
  to take 4 screenshots; no JS errors. Viewed all 4 shots.
- 22:31–22:32: fixed 4 issues found in the shots (kitchen staging
  died at 68 m; farmer off-screen; HUD washed out; end shot showed
  farmyard). Re-took all 4 screenshots; no JS errors.
- 22:32: live-play smoke test in headless Chromium (Enter, jumps,
  Shift burst, P pause/resume): score/distance advanced, pause
  rendered, no JS errors.
- 22:41 WAT (submission session): the kit's local pre-submit check
  failed only on thinking_reproduces — main.ts was the kit starter
  byte for byte, so the entrypoint held no agent-authored line. Fixed
  in this session: rewrote main.ts's header comment to describe Gobble
  Run accurately and added a real guard that exits with an error naming
  the path when game/index.html is missing. Re-ran main.ts twice into
  fresh dirs: outputs byte-identical, dossier.json still 347,733 bytes.
  Committed as a new commit; it must be pushed before submission.
- 22:32: no network references in game/ (grep clean). Ran main.ts
  twice with MAKEFUN_OUTPUT_DIR — outputs byte-identical; dossier.json
  347,733 bytes.
- 22:33: wrote README.md (badges + bounty link per template),
  BUILD_NOTES.md, this log; local git commit (no remote).
- Remaining before the 03:00 WAT deadline: create the public repo
  `gobble-run-turkey-escape-game`, set About, push with a temporary
  token (delete + verify after), submit via kit CLI with transcripts.
  Estimated: repo + push ~10 min, submission ~5–15 min (Pricecheck's
  retry took ~38 s once the API was reachable; its first attempt timed
  out after ~253 s, so keep a retry buffer).
