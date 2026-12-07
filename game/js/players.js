// Players: movement, stamina, dribbling and the tackle. A player is one
// kit on the pitch; the team that owns the ball dribbles, everyone else
// chases space or presses (see ai.js for the decisions).
import { PLAYER, PITCH, FORMATION, TEAMS } from './config.js';

let NEXT_ID = 1;

export class Player {
  constructor(teamKey, slotIndex) {
    this.id = NEXT_ID++;
    this.team = teamKey;
    this.role = FORMATION[slotIndex].role;
    this.slot = FORMATION[slotIndex];
    this.homeX = 0; this.homeY = 0; // formation anchor, set by placeAtKickoff
    this.x = 0; this.y = 0;
    this.px = 0; this.py = 0; // previous position, for facing + dribble offset
    this.vx = 0; this.vy = 0;
    this.stamina = PLAYER.staminaMax;
    this.sprinting = false;
    this.stealTimer = 0;
    this.hasBall = false;
    this.controlled = false; // the one the human drives
    this.dive = 0; // goalkeeper dive timer, 0 = not diving
    this.diveDir = 1;
    this.immune = 0; // seconds of tackle immunity after gaining the ball
    this.flash = 0; // tackle flash timer, for feedback
  }

  get color() { return TEAMS[this.team].color; }
  get trim() { return TEAMS[this.team].trim; }

  // Put the player on its formation slot for a kickoff.
  placeAtKickoff(attackRight) {
    const fx = attackRight ? this.slot.x : 1 - this.slot.x;
    this.homeX = PITCH.x + fx * PITCH.w;
    this.homeY = PITCH.y + this.slot.y * PITCH.h;
    this.x = this.homeX; this.y = this.homeY;
    this.px = this.x; this.py = this.y;
    this.vx = 0; this.vy = 0;
    this.dive = 0; this.stamina = PLAYER.staminaMax;
  }

  // Steer toward a target point at up to `speed`, with acceleration.
  steer(tx, ty, dt, speed) {
    const dx = tx - this.x, dy = ty - this.y;
    const d = Math.hypot(dx, dy);
    if (d < 3) { this.brake(dt); return; }
    const want = Math.min(speed, d * 6);
    const step = PLAYER.accel * dt;
    this.vx += (dx / d) * step;
    this.vy += (dy / d) * step;
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > want) { this.vx = (this.vx / sp) * want; this.vy = (this.vy / sp) * want; }
  }

  brake(dt) {
    const decay = Math.exp(-PLAYER.friction * dt);
    this.vx *= decay; this.vy *= decay;
  }

  // Direct drive for the human-controlled player: input vector -1..1.
  drive(ix, iy, dt, sprint) {
    const wantSprint = sprint && this.stamina > 1 && (ix !== 0 || iy !== 0);
    this.sprinting = wantSprint;
    let top = wantSprint ? PLAYER.sprint : PLAYER.walk;
    if (this.hasBall) top = Math.min(top, PLAYER.withBall + (wantSprint ? 60 : 0));
    if (wantSprint) this.stamina = Math.max(0, this.stamina - PLAYER.sprintDrain * dt);
    else this.stamina = Math.min(PLAYER.staminaMax, this.stamina + PLAYER.staminaRegen * dt);
    const len = Math.hypot(ix, iy);
    if (len < 0.05) { this.brake(dt); return; }
    const nx = ix / len, ny = iy / len;
    this.vx += nx * PLAYER.accel * dt;
    this.vy += ny * PLAYER.accel * dt;
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > top) { this.vx = (this.vx / sp) * top; this.vy = (this.vy / sp) * top; }
  }

  update(dt) {
    this.px = this.x; this.py = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    // Stay on the pitch (goalkeepers may step a little past the line).
    const m = this.role === 'GK' ? 30 : 4;
    this.x = Math.max(PITCH.x - m, Math.min(PITCH.x + PITCH.w + m, this.x));
    this.y = Math.max(PITCH.y + 2, Math.min(PITCH.y + PITCH.h - 2, this.y));
    if (this.stealTimer > 0) this.stealTimer -= dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.immune > 0) this.immune -= dt;
    if (this.dive > 0) this.dive -= dt;
  }

  // Can this player win the ball from its carrier right now? Not during
  // the carrier's first touch — a tackle the instant you receive the ball
  // would make dribbling impossible.
  canSteal(ball) {
    if (this.stealTimer > 0 || !ball.owner || ball.owner.team === this.team) return false;
    if (ball.owner.immune > 0) return false;
    return Math.hypot(ball.x - this.x, ball.y - this.y) < PLAYER.stealRadius;
  }

  // Facing angle, for the kit stripe and the control arrow.
  facing() {
    const dx = this.x - this.px, dy = this.y - this.py;
    if (Math.hypot(dx, dy) < 0.5) return this.team === 'home' ? 0 : Math.PI;
    return Math.atan2(dy, dx);
  }
}

// Draw one player: shadow, kit circle with number, facing tick, stamina bar
// under the human-controlled player, and a ring on the controlled one.
export function drawPlayer(ctx, p, showStamina) {
  const r = PLAYER.radius;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.75, r * 0.9, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();

  if (p.controlled) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 6, 0, Math.PI * 2); ctx.stroke();
    // Direction arrow above the controlled player.
    const a = p.facing();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(a) * (r + 16), p.y + Math.sin(a) * (r + 16));
    ctx.lineTo(p.x + Math.cos(a + 2.6) * (r + 8), p.y + Math.sin(a + 2.6) * (r + 8));
    ctx.lineTo(p.x + Math.cos(a - 2.6) * (r + 8), p.y + Math.sin(a - 2.6) * (r + 8));
    ctx.closePath(); ctx.fill();
  }
  if (p.dive > 0) {
    // Keeper dive: stretch the kit sideways toward the dive direction.
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.diveDir > 0 ? 0.5 : -0.5);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, 0, r + 8, r - 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.trim; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = p.color;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = p.trim; ctx.lineWidth = 2.5; ctx.stroke();
  // Kit stripe across the chest, in facing direction.
  const a = p.facing();
  ctx.strokeStyle = p.trim; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x - Math.cos(a) * r * 0.7, p.y - Math.sin(a) * r * 0.7);
  ctx.lineTo(p.x + Math.cos(a) * r * 0.7, p.y + Math.sin(a) * r * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.id % 10 === 0 ? 10 : p.id % 10), p.x, p.y - r - 10);
  if (p.flash > 0) {
    ctx.strokeStyle = `rgba(255,209,102,${Math.min(1, p.flash * 4)})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2); ctx.stroke();
  }
  if (showStamina && p.controlled) {
    const w = 44, h = 5;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(p.x - w / 2, p.y + r + 8, w, h);
    ctx.fillStyle = p.stamina > 30 ? '#7CFC98' : '#ffb020';
    ctx.fillRect(p.x - w / 2, p.y + r + 8, w * (p.stamina / PLAYER.staminaMax), h);
  }
}
