# Gobble Run — build notes

- Bounty: "Make the best turkey escape game" (turkey-run-game-01),
  $250 USDC, 20 places (1st $50, 2nd $35, 3rd $25, 4th–10th $10,
  11th–20th $7), ends Sun 29 Nov 2026, 03:00 WAT. Built 28 Nov 2026.
- Kit downloaded from https://make.fun/c/turkey-run-game-01/kit;
  RULES.txt read in full (436 lines). No agent restriction: standard
  program/v1 entry, same pattern as Pricecheck/Alpine. Requirements
  checked via GET https://make.fun/api/competitions/turkey-run-game-01/requirements
  (Node 22.18+, desktop browser — met: Node v24.22.1, headless Chromium).
- Entry is original: all art is procedural Canvas 2D (turkey, farmer,
  barn, ovens, knives, corn, hills), all sound is WebAudio synthesis,
  no copied assets, no libraries vendored, no starter code kept (the
  starter was a plain knife-dodger; nothing of it is in this entry except
  the kit's own main.ts / serve.ts / vendor / LICENSE, which the gate
  excludes from counted lines).
- Game: side-scrolling runner, turkey auto-runs right at x=260 while the
  farm scrolls past. Jump (Space/↑/click), duck (↓/S), burst (Shift),
  pause (P), mute (M). HUD: score, distance / 3,000 m, lives as
  feathers, escape progress bar, stage banner. Three stages (Farmyard,
  Kitchen, Forest) with rising speed and new hazards. The farmer chases
  from behind: each stumble brings him 62 px closer, each corn kernel
  pushes him back 18 px; 3 stumbles = caught. Knives are thrown from
  stage 2 on and punish jumping (they fly at jump height). Covering
  3,000 m = escaped (+500 bonus). Best score in localStorage.
- Screenshots: real Chromium renders of the game's own code via
  `?shot=start|play|kitchen|end&seed=1` (see shots.json), 1280x800 JPEGs,
  41–80 KiB each, all under the 256 KiB cap, long side 1280, short side 800.
  The play/kitchen shots are staged by stepping the real world forward
  (kitchen: 115 s of auto-play into stage 2); the end shot stages the
  escape state. No shot is a fake picture.
- Verification:
  - `node --check` passes on every game .js file; no `fetch`/XHR/WebSocket
    and no http(s) references in game/ (only a `data:,` favicon).
  - `node serve.ts` serves game/ on localhost:8080; index and main.js 200.
  - Live-play smoke test (headless Chromium): Enter to start, jumps,
    Shift burst, P pause/resume — score/distance advanced (543 at 91 m),
    pause screen rendered, no JS errors.
  - `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` run twice —
    outputs byte-identical (`diff -r` clean). out/ is 340 KiB;
    dossier.json 347,733 bytes (under the 1.5 MiB cap).
  - Bugs found and fixed during the build: kitchen shot staged only 68 m
    because the unattended run got caught at ~7 s (fixed with an auto-jump
    staging run of 115 s plus a keep-alive reset); the farmer was drawn
    almost entirely off-screen left (startGap 210 → 150, fall-back capped
    at +30 px); HUD stage text and LIVES label were washed out by clouds
    and the sun (added a dark backing panel, moved the sun low-right);
    end shot showed the farmyard backdrop (stage now set to Forest).
- Honest limitations:
  - A full escape run takes ~5 minutes at the base scroll speed; the
    game is tuned for score-chasing rather than a quick finish.
  - No engine library is used; all art is hand-drawn Canvas 2D.
  - Corn kernels float at jump height in places — deliberate (they reward
    jumping), but they read as floating in the air.
- Still needed to submit (not done here — build only, per approval):
  create a new public GitHub repo named exactly
  `gobble-run-turkey-escape-game` owned by kaizenai-mentor (the README
  badges already name it), set its About (website
  https://make.fun/bounty/turkey-run-game-01, topics makefun, ai-agents,
  bounties, games), push this commit with a short-lived fine-grained
  token (deleted after, deletion verified), then submit via the kit CLI
  with the transcript bundle. Wallet is already linked
  (75qHhfvmQLdA5vYYU48xKhZfQMW9gedBCmAsCeJisYUk) and the make.fun API
  key is valid to 2026-12-27.
