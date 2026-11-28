// The game world: a turkey runs right, the farm scrolls left, and the
// farmer closes in every time the turkey is hit. Obstacles are fences,
// hay bales, ovens and falling carving knives; corn is worth points.
// The turkey escapes at GOAL metres, and is caught at zero lives.
// The world advances in fixed steps and takes its steering from the
// caller, so the same seed and the same steering always give the
// same run.

import { CORN, FIELD, GOAL, LIVES, OBSTACLES, PLAYER, STAGES, STEP, WORLD } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CORN = 8;
export const EVENT_JUMP = 16;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';

const OBSTACLE_KINDS = [KIND_FENCE, KIND_HAY, KIND_OVEN, KIND_KNIFE];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}

export function createWorld(random) {
  const state = {
    turkey: { x: PLAYER.x, y: FIELD.groundY - PLAYER.height, vy: 0, ducking: false, onGround: true, runPhase: 0 },
    farmer: { x: -140 },
    distance: 0,
    score: 0,
    lives: LIVES,
    speed: WORLD.baseSpeed,
    obstacles: [],
    corns: [],
    spawnIn: 1.0,
    cornIn: 1.2,
    stage: STAGES[0],
    invulnerable: 0,
    over: false,
    escaped: false,
    time: 0,
  };

  function reset() {
    state.turkey.x = PLAYER.x;
    state.turkey.y = FIELD.groundY - PLAYER.height;
    state.turkey.vy = 0;
    state.turkey.ducking = false;
    state.turkey.onGround = true;
    state.turkey.runPhase = 0;
    state.farmer.x = -140;
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.speed = WORLD.baseSpeed;
    state.obstacles = [];
    state.corns = [];
    state.spawnIn = 1.0;
    state.cornIn = 1.2;
    state.stage = STAGES[0];
    state.invulnerable = 0;
    state.over = false;
    state.escaped = false;
    state.time = 0;
  }

  function spawnObstacle() {
    const kind = OBSTACLE_KINDS[Math.floor(random() * OBSTACLE_KINDS.length)];
    const spec = OBSTACLES[kind];
    const obstacle = { kind, x: FIELD.width + 40, width: spec.width, height: spec.height, vy: 0, passed: false };
    if (kind === KIND_KNIFE) {
      // A carving knife swings at head height: duck under it, do not jump into it.
      obstacle.y = OBSTACLES.knife.y;
      obstacle.x = FIELD.width + 40 + random() * 200;
    } else {
      obstacle.y = FIELD.groundY - spec.height;
    }
    state.obstacles.push(obstacle);
  }

  function spawnCorn() {
    const golden = random() < 0.2;
    const height = random() < 0.5 ? 0 : 150;
    for (let i = 0; i < 3; i += 1) {
      state.corns.push({
        kind: KIND_CORN,
        x: FIELD.width + 40 + i * 46,
        y: FIELD.groundY - 40 - height,
        size: CORN.size,
        golden,
        taken: false,
      });
    }
  }

  function turkeyBox() {
    const t = state.turkey;
    const height = t.ducking ? PLAYER.duckHeight : PLAYER.height;
    return { x: t.x, y: t.y + (PLAYER.height - height), width: PLAYER.width, height };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  /**
   * Advance the world one fixed step. `direction` steers (-1, 0, 1),
   * `jump` and `duck` are the held controls. On the title screen the
   * caller passes attract = true and the turkey runs on its own.
   * Returns the events that happened in this step, as EVENT_* flags.
   */
  function step(dt, direction, jump, duck, attract) {
    if (state.over || state.escaped) return 0;
    state.time += dt;
    let events = 0;
    const t = state.turkey;

    // Speed grows with the stage and with distance.
    const stageIndex = STAGES.indexOf(state.stage);
    state.speed = WORLD.baseSpeed + stageIndex * WORLD.speedPerStage + state.distance * 0.08;
    state.distance += (state.speed * dt) / 10;
    state.stage = stageFor(state.distance);
    state.score += Math.floor(state.speed * dt * 0.02);

    // Steering: the turkey can shuffle a little left and right.
    t.x = Math.min(420, Math.max(80, t.x + direction * PLAYER.moveSpeed * dt));
    t.ducking = duck && t.onGround;
    if (jump && t.onGround && !t.ducking) {
      t.vy = -PLAYER.jumpSpeed;
      t.onGround = false;
      events |= EVENT_JUMP;
    }
    if (!t.onGround) {
      t.vy += PLAYER.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= FIELD.groundY - PLAYER.height) {
        t.y = FIELD.groundY - PLAYER.height;
        t.vy = 0;
        t.onGround = true;
      }
    }
    t.runPhase += dt * (state.speed / 40);
    if (state.invulnerable > 0) state.invulnerable -= dt;

    // The farmer gains ground on every hit, and creeps up slowly.
    state.farmer.x = -140 + (LIVES - state.lives) * 90 + Math.min(60, state.time * 0.4);

    // Spawn obstacles and corn. On the title screen the world scrolls
    // but nothing spawns and nothing can hit the turkey.
    if (!attract) {
      state.spawnIn -= dt;
      if (state.spawnIn <= 0) {
        spawnObstacle();
        const interval = Math.max(WORLD.minSpawnInterval, WORLD.spawnInterval - state.distance * 0.0004);
        state.spawnIn = interval * (0.8 + random() * 0.5);
      }
      state.cornIn -= dt;
      if (state.cornIn <= 0) {
        spawnCorn();
        state.cornIn = WORLD.cornInterval * (0.8 + random() * 0.6);
      }
    }

    // Move and resolve obstacles.
    const box = turkeyBox();
    for (const o of state.obstacles) {
      o.x -= state.speed * dt;
      if (!o.passed && o.x + o.width < t.x) {
        o.passed = true;
        state.score += OBSTACLES[o.kind].points;
      }
      if (!attract && state.invulnerable <= 0 && overlaps(box, { x: o.x, y: o.y, width: o.width, height: o.height })) {
        state.lives -= 1;
        state.invulnerable = 1.6;
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          events |= EVENT_OVER;
        }
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x + o.width > -80);

    // Corn: collect on touch.
    for (const c of state.corns) {
      c.x -= state.speed * dt;
      if (!c.taken && overlaps(box, { x: c.x, y: c.y, width: c.size, height: c.size })) {
        c.taken = true;
        state.score += c.golden ? CORN.goldenPoints : CORN.points;
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((c) => !c.taken && c.x + c.size > -40);

    // Escape: the turkey reaches the far fence at GOAL metres.
    if (state.distance >= GOAL) {
      state.escaped = true;
      events |= EVENT_ESCAPED | EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
