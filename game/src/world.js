// The world: one run of Gobble Run.
// The turkey stays near x = TURKEY.x while the farm scrolls past it.
// Distance grows with the scroll; the farmer chases from behind, gaining
// ground on every stumble and falling back when the turkey eats corn.
// Three stumbles and the farmer catches the turkey; covering the full
// ESCAPE_DISTANCE reaches the forest and the turkey escapes.

import {
  CORN,
  ESCAPE_DISTANCE,
  FARMER,
  FIELD,
  KNIFE,
  LIVES,
  OBSTACLES,
  SPEED,
  STAGES,
  TURKEY,
} from './config.js';

export const EVENT_STUMBLE = 'stumble';
export const EVENT_CORN = 'corn';
export const EVENT_CAUGHT = 'caught';
export const EVENT_ESCAPED = 'escaped';
export const EVENT_STAGE = 'stage';

/** Obstacle kinds the spawner deals, in stage order. */
const STAGE_OBSTACLES = [
  ['fence', 'hay', 'fence', 'hay'],
  ['fence', 'oven', 'hay', 'rack', 'oven'],
  ['fence', 'rack', 'hay', 'fence', 'rack'],
];

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    stage: 0,
    speed: SPEED.base,
    turkey: { y: FIELD.groundY - TURKEY.height, vy: 0, grounded: true, ducking: false, stumble: 0 },
    farmerGap: FARMER.startGap,
    obstacles: [],
    knives: [],
    corns: [],
    over: false,
    escaped: false,
    stageFlash: 0,
  };

  let obstacleTimer = 0.9;
  let cornTimer = 0.5;
  let knifeTimer = KNIFE.interval;
  const listeners = new Map();

  function on(event, fn) {
    if (!listeners.has(event)) listeners.set(event, []);
    listeners.get(event).push(fn);
  }

  function emit(event, value) {
    for (const fn of listeners.get(event) ?? []) fn(value);
  }

  function stageFor(distance) {
    for (let i = 0; i < STAGES.length; i += 1) {
      if (distance < STAGES[i].until) return i;
    }
    return STAGES.length - 1;
  }

  function spawnObstacle() {
    const kinds = STAGE_OBSTACLES[state.stage];
    const kind = kinds[Math.floor(random.next() * kinds.length)];
    const def = OBSTACLES[kind];
    state.obstacles.push({
      kind,
      x: FIELD.width + 60,
      y: FIELD.groundY - def.height,
      width: def.width,
      height: def.height,
      passed: false,
    });
  }

  function spawnCorn() {
    // A little arc of three kernels, sometimes low, sometimes at jump height.
    const high = random.next() < 0.45;
    const baseY = high ? FIELD.groundY - 170 : FIELD.groundY - 40;
    for (let i = 0; i < 3; i += 1) {
      state.corns.push({
        x: FIELD.width + 60 + i * 44,
        y: baseY + (i === 1 ? -18 : 0),
        size: CORN.size,
        taken: false,
      });
    }
  }

  function spawnKnife() {
    state.knives.push({
      x: -40,
      y: FIELD.groundY - random.range(120, 300),
      vx: KNIFE.speed + state.stage * 40,
      vy: random.range(-60, 60),
      angle: 0,
      passed: false,
    });
  }

  function turkeyBox() {
    const height = state.turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    const top = state.turkey.ducking ? FIELD.groundY - TURKEY.duckHeight : state.turkey.y;
    return { x: TURKEY.x, y: top, top, width: TURKEY.width, height };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.top < b.y + b.height && a.top + a.height > b.y;
  }

  function stumble() {
    if (state.turkey.stumble > 0 || state.over) return;
    state.lives -= 1;
    state.turkey.stumble = TURKEY.stumbleInvulnerable;
    state.farmerGap = Math.max(FARMER.catchGap, state.farmerGap - FARMER.stumbleGain);
    emit(EVENT_STUMBLE, state.lives);
    if (state.lives <= 0) {
      state.over = true;
      state.escaped = false;
      emit(EVENT_CAUGHT, state.score);
    }
  }

  return {
    state,
    on,

    reset() {
      state.time = 0;
      state.distance = 0;
      state.score = 0;
      state.lives = LIVES;
      state.stage = 0;
      state.speed = SPEED.base;
      state.turkey.y = FIELD.groundY - TURKEY.height;
      state.turkey.vy = 0;
      state.turkey.grounded = true;
      state.turkey.ducking = false;
      state.turkey.stumble = 0;
      state.farmerGap = FARMER.startGap;
      state.obstacles = [];
      state.knives = [];
      state.corns = [];
      state.over = false;
      state.escaped = false;
      state.stageFlash = 0;
      obstacleTimer = 0.9;
      cornTimer = 0.5;
      knifeTimer = KNIFE.interval;
    },

    /** Advance the run one fixed step. `controls` is { jump, duck, burst }. */
    step(controls, dt) {
      if (state.over) return;
      state.time += dt;

      const stage = stageFor(state.distance);
      if (stage !== state.stage) {
        state.stage = stage;
        state.stageFlash = 2.2;
        emit(EVENT_STAGE, STAGES[stage].name);
      }
      state.speed = SPEED.base + state.stage * SPEED.perStage + (controls.burst ? SPEED.burst : 0);
      const scroll = state.speed * dt;
      state.distance += (scroll / 50) * 1.6;
      state.score += Math.round(scroll / 10);

      // --- turkey vertical motion ---
      const turkey = state.turkey;
      turkey.ducking = controls.duck && turkey.grounded;
      if (controls.jump && turkey.grounded) {
        turkey.vy = TURKEY.jumpVelocity;
        turkey.grounded = false;
      }
      if (!turkey.grounded) {
        turkey.vy += TURKEY.gravity * dt;
        turkey.y += turkey.vy * dt;
        if (turkey.y >= FIELD.groundY - TURKEY.height) {
          turkey.y = FIELD.groundY - TURKEY.height;
          turkey.vy = 0;
          turkey.grounded = true;
        }
      }
      if (turkey.stumble > 0) turkey.stumble -= dt;
      if (state.stageFlash > 0) state.stageFlash -= dt;

      // --- farmer: gains while the turkey dawdles, falls back on corn ---
      state.farmerGap += (FARMER.fallBackSpeed - FARMER.chaseSpeed) * dt * 0.4;
      state.farmerGap = Math.min(FARMER.startGap + 30, state.farmerGap);
      if (state.farmerGap <= FARMER.catchGap) {
        state.over = true;
        state.escaped = false;
        state.lives = 0;
        emit(EVENT_CAUGHT, state.score);
        return;
      }

      // --- spawn ---
      obstacleTimer -= dt;
      if (obstacleTimer <= 0) {
        spawnObstacle();
        obstacleTimer = random.range(0.85, 1.5) * (1 - state.stage * 0.09);
      }
      cornTimer -= dt;
      if (cornTimer <= 0) {
        spawnCorn();
        cornTimer = CORN.interval + random.range(0, CORN.intervalJitter);
      }
      knifeTimer -= dt;
      if (knifeTimer <= 0 && state.stage >= 1) {
        spawnKnife();
        knifeTimer = KNIFE.interval + random.range(0, KNIFE.intervalJitter);
      }

      // --- move everything left with the scroll ---
      for (const obstacle of state.obstacles) obstacle.x -= scroll;
      for (const corn of state.corns) corn.x -= scroll;
      for (const knife of state.knives) {
        knife.x += (knife.vx - state.speed * 0.55) * dt;
        knife.y += knife.vy * dt;
        knife.angle += dt * 9;
      }
      state.obstacles = state.obstacles.filter((o) => o.x + o.width > -80);
      state.corns = state.corns.filter((c) => c.x + c.size > -40);
      state.knives = state.knives.filter((k) => k.x < FIELD.width + 80 && k.y < FIELD.height + 40);

      // --- collisions ---
      const box = turkeyBox();
      for (const obstacle of state.obstacles) {
        if (!obstacle.passed && obstacle.x + obstacle.width < TURKEY.x) {
          obstacle.passed = true;
          state.score += OBSTACLES[obstacle.kind].points;
        }
        if (overlaps(box, { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height })) {
          stumble();
          // Shove the obstacle past so one hit cannot land twice.
          obstacle.x = -100;
        }
      }
      for (const corn of state.corns) {
        if (!corn.taken && overlaps(box, { x: corn.x, y: corn.y, width: corn.size, height: corn.size })) {
          corn.taken = true;
          state.score += CORN.points;
          state.farmerGap = Math.min(FARMER.startGap + 30, state.farmerGap + CORN.farmerSlow);
          emit(EVENT_CORN, state.score);
        }
      }
      state.corns = state.corns.filter((c) => !c.taken);
      for (const knife of state.knives) {
        if (!knife.passed && knife.x > TURKEY.x + TURKEY.width) {
          knife.passed = true;
          state.score += KNIFE.points;
        }
        if (overlaps(box, { x: knife.x - 20, y: knife.y - 6, width: KNIFE.width, height: KNIFE.height })) {
          stumble();
          knife.x = FIELD.width + 100;
        }
      }

      // --- escape? ---
      if (state.distance >= ESCAPE_DISTANCE) {
        state.over = true;
        state.escaped = true;
        state.score += 500;
        emit(EVENT_ESCAPED, state.score);
      }
    },
  };
}
