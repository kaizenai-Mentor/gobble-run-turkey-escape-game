// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens:
// title, play, paused and game over.
//
// ?seed=N fixes the run's random pattern. ?shot=start|play|kitchen|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_STUMBLE } from './world.js';
import { ACTION_CONFIRM, ACTION_DUCK, ACTION_JUMP, ACTION_BURST, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(window);
const audio = createAudio();

let screen = SCREEN_TITLE;
let best = 0;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

best = readBest();

world.on(EVENT_STUMBLE, () => audio.thud());
world.on(EVENT_CORN, () => audio.peck());
world.on(EVENT_CAUGHT, (score) => {
  audio.caught();
  if (score > best) {
    best = score;
    saveBest(best);
  }
  screen = SCREEN_OVER;
});
world.on(EVENT_ESCAPED, (score) => {
  audio.escaped();
  if (score > best) {
    best = score;
    saveBest(best);
  }
  screen = SCREEN_OVER;
});

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  best = Math.max(best, scene.best);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, screen, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulator = 0;

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;

    if (input.wasPressed(ACTION_MUTE)) {
      audio.toggleMute();
      status.textContent = audio.muted ? 'Muted — press M to unmute' : '';
    }

    if (screen === SCREEN_TITLE) {
      if (input.wasPressed(ACTION_CONFIRM) || input.wasPressed(ACTION_JUMP)) {
        audio.unlock();
        audio.gobble();
        world.reset();
        screen = SCREEN_PLAY;
      }
    } else if (screen === SCREEN_PLAY) {
      if (input.wasPressed(ACTION_PAUSE)) {
        screen = SCREEN_PAUSED;
      } else {
        accumulator += elapsed;
        while (accumulator >= STEP) {
          world.step(
            {
              jump: input.wasPressed(ACTION_JUMP),
              duck: input.isHeld(ACTION_DUCK),
              burst: input.isHeld(ACTION_BURST),
            },
            STEP,
          );
          accumulator -= STEP;
          if (world.state.over) break;
        }
      }
    } else if (screen === SCREEN_PAUSED) {
      if (input.wasPressed(ACTION_PAUSE) || input.wasPressed(ACTION_CONFIRM)) {
        screen = SCREEN_PLAY;
      }
    } else if (screen === SCREEN_OVER) {
      if (input.wasPressed(ACTION_CONFIRM) || input.wasPressed(ACTION_JUMP)) {
        audio.unlock();
        world.reset();
        screen = SCREEN_PLAY;
      }
    }

    renderer.draw(world.state, screen, best);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
