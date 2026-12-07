// Passing and shooting: the two verbs that decide a move.
// A pass goes to the teammate best aligned with the aim direction, with a
// lead on their run; a shot rises (vz) and bends toward a corner.
import { PLAYER, PITCH } from './config.js';

// Pick the teammate a pass from `from` should reach, given an aim point.
export function pickPassTarget(from, aimX, aimY, players) {
  const dx = aimX - from.x, dy = aimY - from.y;
  const aimLen = Math.hypot(dx, dy);
  if (aimLen < 10) return null;
  const nx = dx / aimLen, ny = dy / aimLen;
  let best = null, bestScore = -Infinity;
  for (const q of players) {
    if (q.team !== from.team || q.id === from.id) continue;
    const qx = q.x - from.x, qy = q.y - from.y;
    const dist = Math.hypot(qx, qy);
    if (dist < 30 || dist > 620) continue;
    const align = (qx * nx + qy * ny) / dist; // 1 = straight at the aim
    if (align < 0.25) continue;
    // Prefer aligned + open (no opponent within 40px of the receiver).
    let nearestOpp = Infinity;
    for (const o of players) {
      if (o.team === q.team) continue;
      nearestOpp = Math.min(nearestOpp, Math.hypot(o.x - q.x, o.y - q.y));
    }
    const score = align * 2 + Math.min(1, nearestOpp / 120) - dist / 1200;
    if (score > bestScore) { bestScore = score; best = q; }
  }
  return best;
}

// A through ball: the furthest-forward teammate making a run.
export function pickThroughTarget(from, players) {
  const attackRight = from.team === 'home';
  let best = null, bestX = attackRight ? -Infinity : Infinity;
  for (const q of players) {
    if (q.team !== from.team || q.id === from.id || q.role === 'GK') continue;
    if (attackRight ? q.x > bestX : q.x < bestX) { bestX = q.x; best = q; }
  }
  return best;
}

export function doPass(world, from, aimX, aimY, through = false) {
  const { ball } = world;
  if (ball.owner !== from) return false;
  const target = through
    ? pickThroughTarget(from, world.players)
    : pickPassTarget(from, aimX, aimY, world.players);
  if (!target) return false;
  // Lead the receiver: aim where they will be, not where they are.
  const lead = 0.35;
  const tx = target.x + target.vx * lead;
  const ty = target.y + target.vy * lead;
  const dx = tx - ball.x, dy = ty - ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = Math.min(PLAYER.passPower + dist * 0.55, 780);
  ball.kick((dx / dist) * speed, (dy / dist) * speed, 0);
  ball.lastTouch = from;
  world.onPass(from, target);
  return true;
}

export function doShoot(world, from) {
  const { ball } = world;
  if (ball.owner !== from) return false;
  const goalX = from.team === 'home' ? PITCH.x + PITCH.w : PITCH.x;
  const goalY = PITCH.y + PITCH.h / 2;
  // Aim at the far corner from the shooter's position: a shot that rises.
  const corner = from.y < goalY ? goalY + 42 : goalY - 42;
  const dx = goalX - ball.x, dy = corner - ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  const power = Math.min(PLAYER.shootPower, 620 + dist * 0.9);
  // The rise: a real shot leaves the ground (vz), then drops into the net.
  ball.kick((dx / dist) * power, (dy / dist) * power, 190 + Math.random() * 90);
  ball.lastTouch = from;
  world.onShoot(from);
  return true;
}
