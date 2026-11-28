// The screenshot scenes behind ?shot=start|play|end. Each one plays
// the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot (jump when an obstacle is
// close and the turkey is on the ground, duck under a falling knife),
// so the frame is what a short game really looks like and the same
// seed always gives the same frame.

import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 18;
const END_LIMIT_SECONDS = 300;

/** Jump when an obstacle is this close in time, in seconds: the turkey
 * is above a 118-pixel oven from about 0.13 s to 0.68 s after the jump,
 * so jumping 0.25 s before the obstacle arrives clears it. */
const JUMP_SECONDS = 0.25;
/** Duck when a swinging knife is this close in time. */
const DUCK_SECONDS = 0.4;

function autopilot(state, horizon) {
  const t = state.turkey;
  let jump = false;
  let duck = false;
  for (const o of state.obstacles) {
    if (o.x + o.width < t.x) continue;
    const gap = o.x - (t.x + PLAYER.width);
    const seconds = Math.max(0, gap) / state.speed;
    if (seconds > horizon) continue;
    if (o.kind === 'knife') {
      if (seconds < DUCK_SECONDS) duck = true;
    } else if (t.onGround && seconds < JUMP_SECONDS) {
      jump = true;
    }
  }
  return { jump, duck };
}

/**
 * Set `world` to the named scene (start, play or end; any other name
 * is start) and return the screen to draw over it and the best score
 * to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, 0, false, false, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? 0.25 : 0.7;
  for (let index = 0; index < limit / STEP; index += 1) {
    const move = autopilot(world.state, horizon);
    if (world.step(STEP, 0, move.jump, move.duck, false) & EVENT_OVER) break;
  }
  const over = world.state.over || world.state.escaped;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
