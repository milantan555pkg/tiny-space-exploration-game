// Stellar Cartographer — rendering: the starfield, the six bodies, the ship,
// the HUD, the discovery log, the minimap, and the title/win/lose screens.

import { PHASE } from './world.js';
import { SHIP, VIEW_H, VIEW_W, WIN_CRYSTALS, WORLD_H, WORLD_W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStarfield(ctx, world) {
  const cam = world.camera;
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const nebula of world.nebulae) {
    const x = nebula.x - cam.x;
    const y = nebula.y - cam.y;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, nebula.r);
    glow.addColorStop(0, nebula.color + '55');
    glow.addColorStop(1, nebula.color + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - nebula.r, y - nebula.r, nebula.r * 2, nebula.r * 2);
  }
  // The system's sun, fixed in the sky at the map's heart.
  const sunX = WORLD_W / 2 - cam.x;
  const sunY = WORLD_H / 2 - cam.y;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 260);
  sunGlow.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
  sunGlow.addColorStop(0.25, 'rgba(255, 170, 80, 0.18)');
  sunGlow.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  for (const star of world.stars) {
    const x = star.x - cam.x * star.depth;
    const y = star.y - cam.y * star.depth;
    if (x < -4 || x > VIEW_W + 4 || y < -4 || y > VIEW_H + 4) continue;
    const alpha = 0.45 + 0.55 * Math.abs(Math.sin(world.time * 1.4 + star.twinkle));
    ctx.fillStyle = `rgba(235, 240, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBody(ctx, world, body) {
  const cam = world.camera;
  const x = body.x - cam.x;
  const y = body.y - cam.y;
  if (x < -body.radius - 160 || x > VIEW_W + body.radius + 160
    || y < -body.radius - 160 || y > VIEW_H + body.radius + 160) return;
  const glow = ctx.createRadialGradient(x, y, body.radius * 0.4, x, y, body.radius * 1.7);
  glow.addColorStop(0, body.color + '44');
  glow.addColorStop(1, body.color + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(x - body.radius * 1.7, y - body.radius * 1.7, body.radius * 3.4, body.radius * 3.4);

  if (body.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35);
    ctx.strokeStyle = body.color + 'aa';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, body.radius * 1.55, body.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const shade = ctx.createRadialGradient(x - body.radius * 0.35, y - body.radius * 0.4, body.radius * 0.1, x, y, body.radius);
  shade.addColorStop(0, body.color);
  shade.addColorStop(1, body.dark);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(x, y, body.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface markings: a few darker patches so each world reads at a glance.
  ctx.fillStyle = body.dark + '88';
  const patches = 5;
  for (let i = 0; i < patches; i++) {
    const a = (i / patches) * Math.PI * 2 + body.pulse;
    const px = x + Math.cos(a) * body.radius * 0.5;
    const py = y + Math.sin(a) * body.radius * 0.45;
    ctx.beginPath();
    ctx.ellipse(px, py, body.radius * 0.28, body.radius * 0.16, a, 0, Math.PI * 2);
    ctx.fill();
  }
  // Surveyed bodies get a green tick ring; unsurveyed ones pulse a gold ring.
  ctx.lineWidth = 3;
  if (body.surveyed) {
    ctx.strokeStyle = '#7ee787';
    ctx.beginPath();
    ctx.arc(x, y, body.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const pulse = 0.5 + 0.5 * Math.sin(world.time * 2 + body.pulse);
    ctx.strokeStyle = `rgba(255, 214, 130, ${(0.35 + 0.45 * pulse).toFixed(2)})`;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(x, y, body.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Name label under the body.
  ctx.fillStyle = 'rgba(240, 244, 255, 0.92)';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(body.name, x, y + body.radius + 30);
  ctx.fillStyle = 'rgba(180, 190, 215, 0.85)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(body.kind, x, y + body.radius + 47);
  // Scan-range hint when the ship is near, under the name label so it never
  // collides with the announcement banner at the top of the screen.
  const gap = Math.hypot(body.x - world.ship.x, body.y - world.ship.y) - body.radius;
  if (gap <= SHIP.scanRange + 40 && !body.surveyed) {
    ctx.fillStyle = '#ffd682';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('Press E to scan', x, y + body.radius + 64);
  }
}

function drawAsteroid(ctx, world, rock) {
  const cam = world.camera;
  const x = rock.x - cam.x;
  const y = rock.y - cam.y;
  if (x < -60 || x > VIEW_W + 60 || y < -60 || y > VIEW_H + 60) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rock.rot);
  ctx.fillStyle = '#8d8578';
  ctx.strokeStyle = '#5d564a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const points = 8;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const r = rock.r * (0.78 + 0.22 * Math.sin(rock.seed + i * 2.7));
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, world) {
  const cam = world.camera;
  const ship = world.ship;
  const x = ship.x - cam.x;
  const y = ship.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const flick = 14 + Math.random() * 10;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flick);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8ecf4';
  ctx.strokeStyle = '#7ee787';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3f8fd2';
  ctx.beginPath();
  ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrystals(ctx, world) {
  const cam = world.camera;
  for (const crystal of world.crystals) {
    if (crystal.taken) continue;
    const x = crystal.x - cam.x;
    const y = crystal.y - cam.y;
    if (x < -20 || x > VIEW_W + 20 || y < -20 || y > VIEW_H + 20) continue;
    const pulse = 0.6 + 0.4 * Math.sin(world.time * 3 + crystal.pulse);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = `rgba(126, 231, 135, ${pulse.toFixed(2)})`;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = '#eaffea';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, -5, 10, 10);
    ctx.restore();
  }
}

function drawOffscreenMarkers(ctx, world) {
  const ship = world.ship;
  ctx.font = 'bold 12px system-ui, sans-serif';
  for (const body of world.bodies) {
    if (body.surveyed) continue;
    const dx = body.x - ship.x;
    const dy = body.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const screenX = body.x - world.camera.x;
    const screenY = body.y - world.camera.y;
    if (screenX > -50 && screenX < VIEW_W + 50 && screenY > -50 && screenY < VIEW_H + 50) continue;
    const angle = Math.atan2(dy, dx);
    const mx = Math.max(24, Math.min(VIEW_W - 24, VIEW_W / 2 + Math.cos(angle) * (VIEW_W / 2 - 30)));
    const my = Math.max(24, Math.min(VIEW_H - 24, VIEW_H / 2 + Math.sin(angle) * (VIEW_H / 2 - 30)));
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(angle);
    ctx.fillStyle = body.color;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(240, 244, 255, 0.9)';
    // Keep the label on screen: right-align it when the marker is at the edge.
    const labelX = Math.min(mx, VIEW_W - 8);
    ctx.textAlign = mx > VIEW_W - 100 ? 'right' : 'center';
    ctx.fillText(`${body.name} ${Math.round(dist)}`, labelX, my + 24);
    ctx.textAlign = 'left';
  }
}

function drawHud(ctx, world) {
  // Top bar: title, hull, crystals, surveyed count. Wide enough that the
  // title, the hull bar and the two figures never overlap each other.
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  roundRect(ctx, 12, 12, 740, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#f0f4ff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STELLAR CARTOGRAPHER', 26, 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#b4bed7';
  ctx.fillText('Kestrel System', 26, 54);
  // Hull bar.
  ctx.fillStyle = '#2a3145';
  roundRect(ctx, 258, 24, 130, 12, 6);
  ctx.fill();
  const hullFrac = Math.max(0, world.ship.hull / 100);
  ctx.fillStyle = hullFrac > 0.5 ? '#7ee787' : hullFrac > 0.25 ? '#ffd682' : '#ff7b72';
  roundRect(ctx, 258, 24, 130 * hullFrac, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#f0f4ff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`Hull ${Math.round(world.ship.hull)}%`, 258, 53);
  // Crystals.
  ctx.fillStyle = '#7ee787';
  ctx.save();
  ctx.translate(424, 30);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();
  ctx.fillStyle = '#f0f4ff';
  ctx.fillText(`${world.crystalsHeld} / ${WIN_CRYSTALS}`, 436, 35);
  ctx.fillStyle = '#b4bed7';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Xenocrystals', 436, 53);
  // Surveyed count.
  ctx.fillStyle = '#f0f4ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Surveyed ${world.surveyedCount} / ${world.bodies.length}`, 556, 35);
  ctx.fillStyle = '#b4bed7';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Press E near a body', 556, 53);

  // Discovery log, bottom left.
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  roundRect(ctx, 12, VIEW_H - 178, 430, 166, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd682';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('DISCOVERY LOG', 26, VIEW_H - 154);
  ctx.font = '12.5px system-ui, sans-serif';
  world.log.slice(0, 6).forEach((entry, i) => {
    ctx.fillStyle = i === 0 ? '#f0f4ff' : '#b4bed7';
    const line = entry.text.length > 62 ? entry.text.slice(0, 62) + '…' : entry.text;
    ctx.fillText(`• ${line}`, 26, VIEW_H - 132 + i * 19);
  });
  if (world.log.length === 0) {
    ctx.fillStyle = '#b4bed7';
    ctx.fillText('• Nothing found yet — fly to a body and press E.', 26, VIEW_H - 132);
  }

  // Controls hint, bottom right.
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  roundRect(ctx, VIEW_W - 322, VIEW_H - 66, 310, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#b4bed7';
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.fillText('W / ↑ thrust   ← → steer   Space brake', VIEW_W - 308, VIEW_H - 44);
  ctx.fillText('E scan & harvest   P pause   R restart', VIEW_W - 308, VIEW_H - 26);

  // Transient announcement, centre top.
  if (world.message && world.time < world.messageUntil) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    const w = ctx.measureText(world.message).width + 32;
    ctx.fillStyle = 'rgba(5, 8, 18, 0.78)';
    roundRect(ctx, (VIEW_W - w) / 2, 84, w, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd682';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW_W / 2, 107);
    ctx.textAlign = 'left';
  }
}

function drawMinimap(ctx, world) {
  const mw = 190;
  const mh = 124;
  const mx = VIEW_W - mw - 12;
  const my = 82;
  const sx = mw / WORLD_W;
  const sy = mh / WORLD_H;
  ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
  roundRect(ctx, mx, my, mw, mh, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 190, 215, 0.35)';
  ctx.strokeRect(mx + 0.5, my + 0.5, mw, mh);
  for (const body of world.bodies) {
    ctx.fillStyle = body.surveyed ? '#7ee787' : body.color;
    ctx.beginPath();
    ctx.arc(mx + body.x * sx, my + body.y * sy, body.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const rock of world.asteroids) {
    ctx.fillStyle = 'rgba(141, 133, 120, 0.7)';
    ctx.fillRect(mx + rock.x * sx - 1, my + rock.y * sy - 1, 2, 2);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mx + world.ship.x * sx, my + world.ship.y * sy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Viewport rectangle.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.strokeRect(mx + world.camera.x * sx, my + world.camera.y * sy, VIEW_W * sx, VIEW_H * sy);
  ctx.fillStyle = '#b4bed7';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('SYSTEM MAP', mx + 8, my + mh - 8);
}

function drawCenteredPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(3, 5, 12, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 640;
  const h = 150 + lines.length * 30;
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = '#0b1020';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, y + 62);
  ctx.fillStyle = '#e8ecf4';
  ctx.font = '16px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, y + 108 + i * 30);
  });
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  if (world.phase === PHASE.TITLE) {
    drawStarfield(ctx, world);
    for (const body of world.bodies) drawBody(ctx, world, body);
    drawShip(ctx, world);
    drawCenteredPanel(ctx, 'STELLAR CARTOGRAPHER', [
      'Chart the Kestrel system. Survey all six bodies.',
      'Gather 40 xenocrystals. Mind the asteroids.',
      '',
      'W / ↑ thrust      ← → steer      Space brake      E scan & harvest',
      'Press Enter to launch',
    ], '#7ee787');
    return;
  }
  drawStarfield(ctx, world);
  for (const body of world.bodies) drawBody(ctx, world, body);
  for (const rock of world.asteroids) drawAsteroid(ctx, world, rock);
  drawCrystals(ctx, world);
  drawShip(ctx, world);
  drawOffscreenMarkers(ctx, world);
  drawHud(ctx, world);
  drawMinimap(ctx, world);
  if (world.phase === PHASE.PAUSED) {
    drawCenteredPanel(ctx, 'PAUSED', ['Press P to resume', 'R restarts the mission'], '#ffd682');
  } else if (world.phase === PHASE.WON) {
    drawCenteredPanel(ctx, 'MISSION COMPLETE', [
      `All six bodies surveyed — ${world.crystalsHeld} xenocrystals secured.`,
      'The Kestrel system is charted. The Cartographer flies home a hero.',
      '',
      'Press R to fly again',
    ], '#7ee787');
  } else if (world.phase === PHASE.LOST) {
    drawCenteredPanel(ctx, 'SHIP LOST', [
      'The hull gave out among the rocks of the Kestrel system.',
      `You held ${world.crystalsHeld} xenocrystals and surveyed ${world.surveyedCount} of 6 bodies.`,
      '',
      'Press R to try again',
    ], '#ff7b72');
  }
}
