// Stellar Cartographer — screenshot presets: ?shot=start|play|end&seed=N puts
// the game into a fixed, readable state so the maker's screenshots show the
// title, a mid-mission flight, and the completed mission.

import { PHASE } from './world.js';

export function applyShot(world, shot) {
  if (!shot) return;
  if (shot === 'start') {
    world.phase = PHASE.TITLE;
    // Frame the title over the system itself: Ember Prime below the panel,
    // the ship waiting at the right, the camera fixed at the map's corner.
    world.ship.x = 1150;
    world.ship.y = 650;
    world.ship.angle = Math.PI; // facing Ember Prime, to the left
    world.camera.x = 0;
    world.camera.y = 0;
    return;
  }
  if (shot === 'play') {
    world.phase = PHASE.PLAYING;
    // A mid-mission moment: two bodies surveyed, some crystals in hand, the
    // ship closing on Tidewater with its scan ring lit.
    const ember = world.bodies.find((b) => b.id === 'ember');
    const verdant = world.bodies.find((b) => b.id === 'verdant');
    for (const body of [ember, verdant]) {
      if (!body) continue;
      body.surveyed = true;
      body.harvested = true;
      world.surveyedCount += 1;
      world.crystalsHeld += body.yield;
    }
    world.crystalsHeld += 4;
    world.ship.x = 2350 - 260;
    world.ship.y = 420 + 180;
    world.ship.angle = Math.atan2(420 - world.ship.y, 2350 - world.ship.x);
    world.ship.vx = 90;
    world.ship.vy = -40;
    world.camera.x = Math.max(0, Math.min(5200 - 1280, world.ship.x - 640));
    world.camera.y = Math.max(0, Math.min(3600 - 720, world.ship.y - 360));
    world.log.unshift({ t: 41, text: 'Harvested +10 Xenocrystals at Verdant.' });
    world.log.unshift({ t: 32, text: 'Surveyed Verdant — Jungle world. Bioluminescent canopy.' });
    world.log.unshift({ t: 18, text: 'Harvested +12 Xenocrystals at Ember Prime.' });
    world.log.unshift({ t: 12, text: 'Surveyed Ember Prime — Desert world. Glass dunes.' });
    world.log.unshift({ t: 0, text: 'Launch from Kestrel Station. Six bodies to survey.' });
    world.message = 'Tidewater in range — press E to scan';
    world.messageUntil = 99999;
    return;
  }
  if (shot === 'end') {
    world.phase = PHASE.WON;
    for (const body of world.bodies) {
      body.surveyed = true;
      body.harvested = true;
    }
    world.surveyedCount = world.bodies.length;
    world.crystalsHeld = 47;
    world.ship.x = 2900;
    world.ship.y = 2100;
    world.camera.x = Math.max(0, Math.min(5200 - 1280, world.ship.x - 640));
    world.camera.y = Math.max(0, Math.min(3600 - 720, world.ship.y - 360));
    world.log.unshift({ t: 402, text: 'Mission complete: 47 xenocrystals, all six bodies surveyed.' });
    world.log.unshift({ t: 388, text: 'Harvested +16 Xenocrystals at The Maw.' });
    world.log.unshift({ t: 371, text: 'Surveyed The Maw — Anomaly. The readings make no sense.' });
  }
}
