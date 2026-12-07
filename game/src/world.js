// Stellar Cartographer — the world: the ship, the six bodies, the asteroid
// belt, the crystal fields, the discovery log, and the win/lose rules.

import { ASTEROID_COUNT, ASTEROID_MAX_R, ASTEROID_MIN_R, BODIES, NEBULA_COUNT, SHIP, STAR_COUNT, VIEW_H, VIEW_W, WIN_CRYSTALS, WORLD_H, WORLD_W } from './config.js';
import { isHeld, wasPressed } from './input.js';
import { mulberry32, range } from './random.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  WON: 'won',
  LOST: 'lost',
};

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      r: range(rng, 0.6, 2.2),
      depth: range(rng, 0.25, 1), // parallax depth: far stars move slower
      twinkle: range(rng, 0, Math.PI * 2),
    });
  }
  const nebulae = [];
  const nebulaColors = ['#3b2a6e', '#173a5e', '#5e2a3a', '#1d4a3a'];
  for (let i = 0; i < NEBULA_COUNT; i++) {
    nebulae.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      r: range(rng, 260, 520),
      color: nebulaColors[i % nebulaColors.length],
    });
  }
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i++) {
    let x = 0;
    let y = 0;
    let ok = false;
    while (!ok) {
      x = range(rng, 120, WORLD_W - 120);
      y = range(rng, 120, WORLD_H - 120);
      // Keep the lanes near planets and the start clear of rocks.
      ok = BODIES.every((b) => Math.hypot(b.x - x, b.y - y) > b.radius + 220)
        && Math.hypot(600 - x, 1800 - y) > 320;
    }
    asteroids.push({
      x, y,
      r: range(rng, ASTEROID_MIN_R, ASTEROID_MAX_R),
      vx: range(rng, -14, 14),
      vy: range(rng, -14, 14),
      rot: range(rng, 0, Math.PI * 2),
      spin: range(rng, -0.4, 0.4),
      seed: rng() * 100,
    });
  }
  // Loose crystal clusters drifting between the bodies, for gathering en route.
  const crystals = [];
  for (let i = 0; i < 22; i++) {
    crystals.push({
      x: range(rng, 150, WORLD_W - 150),
      y: range(rng, 150, WORLD_H - 150),
      taken: false,
      pulse: range(rng, 0, Math.PI * 2),
    });
  }
  return {
    seed,
    time: 0,
    phase: PHASE.TITLE,
    stars,
    nebulae,
    asteroids,
    crystals,
    bodies: BODIES.map((b) => ({ ...b, surveyed: false, harvested: false, pulse: rng() * Math.PI * 2 })),
    ship: {
      x: 600, y: 1800, vx: 0, vy: 0,
      angle: -Math.PI / 2,
      hull: SHIP.hull,
      thrusting: false,
    },
    crystalsHeld: 0,
    surveyedCount: 0,
    log: [],
    message: '',
    messageUntil: 0,
    scanCooldown: 0,
    camera: { x: 600 - VIEW_W / 2, y: 1800 - VIEW_H / 2 },
  };
}

function addLog(world, text) {
  world.log.unshift({ t: world.time, text });
  if (world.log.length > 9) world.log.length = 9;
}

function announce(world, text) {
  world.message = text;
  world.messageUntil = world.time + 3.2;
}

function nearestBody(world) {
  let best = null;
  let bestD = Infinity;
  for (const body of world.bodies) {
    const d = Math.hypot(body.x - world.ship.x, body.y - world.ship.y) - body.radius;
    if (d < bestD) {
      bestD = d;
      best = body;
    }
  }
  return { body: best, gap: bestD };
}

export function updateWorld(world, dt) {
  if (world.phase === PHASE.TITLE) {
    if (wasPressed('start')) {
      world.phase = PHASE.PLAYING;
      addLog(world, 'Launch from Kestrel Station. Six bodies to survey.');
      announce(world, 'Survey all six bodies — gather 40 xenocrystals');
    }
    return;
  }
  if (world.phase === PHASE.WON || world.phase === PHASE.LOST) {
    if (wasPressed('restart')) resetWorld(world);
    return;
  }
  if (wasPressed('pause')) {
    world.phase = world.phase === PHASE.PAUSED ? PHASE.PLAYING : PHASE.PAUSED;
    return;
  }
  if (world.phase === PHASE.PAUSED) return;

  world.time += dt;
  const ship = world.ship;

  // Steering: turn with left/right, thrust with up, brake with space.
  if (isHeld('left')) ship.angle -= SHIP.turnSpeed * dt;
  if (isHeld('right')) ship.angle += SHIP.turnSpeed * dt;
  ship.thrusting = isHeld('up');
  if (ship.thrusting) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
  }
  if (isHeld('brake')) {
    ship.vx *= Math.max(0, 1 - 3.2 * dt);
    ship.vy *= Math.max(0, 1 - 3.2 * dt);
  }
  const damp = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The system's edge pushes back; there is nothing beyond the map.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > WORLD_W - 40) { ship.x = WORLD_W - 40; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > WORLD_H - 40) { ship.y = WORLD_H - 40; ship.vy = -Math.abs(ship.vy) * 0.4; }

  // Asteroids drift, spin, and hurt when they hit the hull.
  for (const rock of world.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.rot += rock.spin * dt;
    if (rock.x < 30 || rock.x > WORLD_W - 30) rock.vx *= -1;
    if (rock.y < 30 || rock.y > WORLD_H - 30) rock.vy *= -1;
    const d = Math.hypot(rock.x - ship.x, rock.y - ship.y);
    if (d < rock.r + SHIP.radius) {
      const hitSpeed = Math.hypot(ship.vx - rock.vx, ship.vy - rock.vy);
      const damage = Math.max(4, Math.round(hitSpeed / 14));
      ship.hull -= damage;
      // Bounce off the rock so one hit does not become many.
      const nx = (ship.x - rock.x) / (d || 1);
      const ny = (ship.y - rock.y) / (d || 1);
      ship.x = rock.x + (rock.r + SHIP.radius + 2) * nx;
      ship.y = rock.y + (rock.r + SHIP.radius + 2) * ny;
      ship.vx = nx * 120;
      ship.vy = ny * 120;
      announce(world, `Hull hit! -${damage} integrity`);
      if (ship.hull <= 0) {
        ship.hull = 0;
        world.phase = PHASE.LOST;
        addLog(world, 'Hull breached. The Cartographer is lost.');
        return;
      }
    }
  }

  // Bodies are solid: bouncing off one costs a little hull, like a rock.
  for (const body of world.bodies) {
    const d = Math.hypot(body.x - ship.x, body.y - ship.y);
    if (d < body.radius + SHIP.radius) {
      const nx = (ship.x - body.x) / (d || 1);
      const ny = (ship.y - body.y) / (d || 1);
      ship.x = body.x + (body.radius + SHIP.radius + 2) * nx;
      ship.y = body.y + (body.radius + SHIP.radius + 2) * ny;
      const into = -(ship.vx * nx + ship.vy * ny);
      if (into > 60) {
        ship.hull -= 3;
        announce(world, 'Scraped the surface! -3 hull');
        if (ship.hull <= 0) {
          ship.hull = 0;
          world.phase = PHASE.LOST;
          addLog(world, 'Hull breached on landing. The Cartographer is lost.');
          return;
        }
      }
      ship.vx = nx * 90;
      ship.vy = ny * 90;
    }
  }

  // Loose crystals: fly through one to pick it up.
  for (const crystal of world.crystals) {
    if (crystal.taken) continue;
    if (Math.hypot(crystal.x - ship.x, crystal.y - ship.y) < SHIP.collectRange * 0.55) {
      crystal.taken = true;
      world.crystalsHeld += 1;
    }
  }

  // Scan (E): survey the nearest body in range, and harvest its yield once.
  world.scanCooldown = Math.max(0, world.scanCooldown - dt);
  if (wasPressed('scan') && world.scanCooldown <= 0) {
    world.scanCooldown = 0.6;
    const { body, gap } = nearestBody(world);
    if (body && gap <= SHIP.scanRange) {
      if (!body.surveyed) {
        body.surveyed = true;
        world.surveyedCount += 1;
        addLog(world, `Surveyed ${body.name} — ${body.kind}. ${body.blurb}`);
      }
      if (!body.harvested) {
        body.harvested = true;
        world.crystalsHeld += body.yield;
        addLog(world, `Harvested +${body.yield} ${body.resource} at ${body.name}.`);
        announce(world, `+${body.yield} ${body.resource} — ${world.crystalsHeld} held`);
      } else if (body.surveyed) {
        announce(world, `${body.name} already surveyed and harvested`);
      }
    } else {
      announce(world, 'Nothing in scan range — fly closer to a body');
    }
  }

  // Win: every body surveyed and the crystal quota met.
  if (world.surveyedCount >= world.bodies.length && world.crystalsHeld >= WIN_CRYSTALS) {
    world.phase = PHASE.WON;
    addLog(world, `Mission complete: ${world.crystalsHeld} xenocrystals, all six bodies surveyed.`);
  }

  // Camera follows the ship, clamped to the system.
  const targetX = Math.max(0, Math.min(WORLD_W - VIEW_W, ship.x - VIEW_W / 2));
  const targetY = Math.max(0, Math.min(WORLD_H - VIEW_H, ship.y - VIEW_H / 2));
  world.camera.x += (targetX - world.camera.x) * Math.min(1, 5 * dt);
  world.camera.y += (targetY - world.camera.y) * Math.min(1, 5 * dt);
}

function resetWorld(world) {
  const fresh = createWorld(world.seed);
  // Keep the same seed so the layout is identical on restart.
  Object.assign(world, fresh);
  world.phase = PHASE.PLAYING;
  addLog(world, 'Launch from Kestrel Station. Six bodies to survey.');
}
