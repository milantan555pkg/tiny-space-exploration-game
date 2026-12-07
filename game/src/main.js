// Stellar Cartographer — entry point: canvas setup, the fixed-step loop, and
// the wiring between input, world and render.

import { VIEW_H, VIEW_W } from './config.js';
import { bindInput, endFrameInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createWorld, updateWorld } from './world.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const world = createWorld(seed);
applyShot(world, shot);
bindInput();

// Exposed for automated play-testing (screenshots and smoke tests read the
// live state through it); the game itself never reads it back.
window.__stellar = world;

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    updateWorld(world, STEP);
    endFrameInput();
    acc -= STEP;
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
