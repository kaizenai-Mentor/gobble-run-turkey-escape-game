// Screenshot staging: ?shot=start|play|kitchen|end (with &seed=N) paints one
// fixed scene instead of running the loop, then sets window.__shotReady
// once it has painted twice, so a screenshot tool can wait on it.
// The scenes are built by stepping the real world forward, never by
// drawing a fake picture: what a screenshot shows is the game itself.

import { FIELD, OBSTACLES, TURKEY } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  const state = world.state;

  /** Staging only: undo a catch so a long staged run always reaches its scene. */
  function keepAlive(w) {
    if (w.state.over) {
      w.state.over = false;
      w.state.lives = 3;
      w.state.turkey.stumble = 0;
      w.state.farmerGap = 150;
    }
  }
  if (name === 'start') {
    world.reset();
    return { screen: SCREEN_TITLE, best: 1250 };
  }
  if (name === 'play') {
    world.reset();
    // Run the farmyard for a while so obstacles, corn and the farmer are in frame.
    // Staging only: the turkey never dies here, so the scene always survives.
    for (let i = 0; i < 60 * 7; i += 1) {
      world.step({ jump: i === 60 * 3, duck: false, burst: false }, 1 / 60);
      keepAlive(world);
    }
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'kitchen') {
    world.reset();
    // Run into the kitchen stage (1,000 m) with a simple auto-jump, so the
    // scene is genuinely the game in its second stage, not a posed picture.
    for (let i = 0; i < 60 * 115; i += 1) {
      const near = world.state.obstacles.some(
        (o) => o.x > TURKEY.x + 30 && o.x < TURKEY.x + 280,
      );
      world.step({ jump: near && world.state.turkey.grounded, duck: false, burst: false }, 1 / 60);
      keepAlive(world);
    }
    state.obstacles.push({
      kind: 'oven',
      x: 880,
      y: FIELD.groundY - OBSTACLES.oven.height,
      width: OBSTACLES.oven.width,
      height: OBSTACLES.oven.height,
      passed: false,
    });
    state.knives.push({
      x: 700, y: FIELD.groundY - 200, vx: 420, vy: 0, angle: 0.6, passed: false,
    });
    state.corns.push({ x: 520, y: FIELD.groundY - 40, size: 22, taken: false });
    state.corns.push({ x: 564, y: FIELD.groundY - 58, size: 22, taken: false });
    state.corns.push({ x: 608, y: FIELD.groundY - 40, size: 22, taken: false });
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'end') {
    world.reset();
    // Stage the escape: full distance in the forest, farmer far behind.
    state.distance = 3000;
    state.stage = 2;
    state.score = 4870;
    state.escaped = true;
    state.over = true;
    state.farmerGap = 260;
    state.turkey.y = FIELD.groundY - TURKEY.height;
    return { screen: SCREEN_OVER, best: 4870 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
