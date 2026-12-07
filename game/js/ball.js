// The ball: ground roll, air time on shots, and the goal-line test.
// A shot rises: z is height above the ground, drawn as a shadow on the
// ground plus the ball above it, so a rising shot reads at speed.
import { BALL, PITCH, GOAL_HALF } from './config.js';

export class Ball {
  constructor() {
    this.reset();
  }

  reset(x, y) {
    this.x = x ?? (PITCH.x + PITCH.w / 2);
    this.y = y ?? (PITCH.y + PITCH.h / 2);
    this.z = 0; // height above the pitch
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.owner = null; // player currently dribbling it, or null when loose
    this.lastTouch = null;
    this.trail = [];
  }

  kick(vx, vy, vz = 0) {
    const sp = Math.hypot(vx, vy);
    const cap = BALL.maxSpeed;
    if (sp > cap) { vx = (vx / sp) * cap; vy = (vy / sp) * cap; }
    this.vx = vx; this.vy = vy; this.vz = vz;
    this.owner = null;
  }

  update(dt) {
    if (this.owner) {
      // Dribbled: glued just ahead of its owner's feet.
      const o = this.owner;
      const dx = o.x - o.px, dy = o.y - o.py;
      const len = Math.hypot(dx, dy) || 1;
      this.x = o.x + (dx / len) * 20;
      this.y = o.y + (dy / len) * 20;
      this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
      this.trail.length = 0;
      return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    // Gravity on the height channel only — a shot rises, then drops.
    if (this.z > 0 || this.vz !== 0) {
      this.z += this.vz * dt;
      this.vz -= 1500 * dt;
      if (this.z <= 0) { this.z = 0; this.vz = -this.vz * BALL.bounce; if (Math.abs(this.vz) < 60) this.vz = 0; }
    }
    const fr = this.z > 0 ? BALL.airFriction : BALL.friction;
    const decay = Math.exp(-fr * dt);
    this.vx *= decay; this.vy *= decay;
    if (Math.hypot(this.vx, this.vy) < 4) { this.vx = 0; this.vy = 0; }

    // Side walls (top/bottom of the pitch) bounce the ball back in.
    if (this.y < PITCH.y + BALL.radius) { this.y = PITCH.y + BALL.radius; this.vy = Math.abs(this.vy) * 0.6; }
    if (this.y > PITCH.y + PITCH.h - BALL.radius) { this.y = PITCH.y + PITCH.h - BALL.radius; this.vy = -Math.abs(this.vy) * 0.6; }
    // End walls: bounce, unless the ball is inside a goal mouth (then it is a goal).
    const inMouth = Math.abs(this.y - (PITCH.y + PITCH.h / 2)) < GOAL_HALF;
    if (this.x < PITCH.x + BALL.radius && !inMouth) { this.x = PITCH.x + BALL.radius; this.vx = Math.abs(this.vx) * 0.6; }
    if (this.x > PITCH.x + PITCH.w - BALL.radius && !inMouth) { this.x = PITCH.x + PITCH.w - BALL.radius; this.vx = -Math.abs(this.vx) * 0.6; }

    this.trail.push({ x: this.x, y: this.y, z: this.z });
    if (this.trail.length > 14) this.trail.shift();
  }

  // Which goal, if any, has the ball just crossed? 'home' = ball in the
  // home (left) goal, i.e. the away team scored. Returns null otherwise.
  crossedLine() {
    const cy = PITCH.y + PITCH.h / 2;
    if (Math.abs(this.y - cy) >= GOAL_HALF) return null;
    if (this.z > 46) return null; // over the bar: no goal
    if (this.x < PITCH.x - 4) return 'home';
    if (this.x > PITCH.x + PITCH.w + 4) return 'away';
    return null;
  }

  speed() { return Math.hypot(this.vx, this.vy); }
}

// Draw the ball with its motion trail and its ground shadow.
export function drawBall(ctx, ball) {
  const { x, y, z } = ball;
  // Trail: fading white dashes behind a fast ball.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 1; i < ball.trail.length; i++) {
    const a = ball.trail[i], b = ball.trail[i - 1];
    if (Math.hypot(a.x - b.x, a.y - b.y) < 2) continue;
    ctx.strokeStyle = `rgba(255,255,255,${(i / ball.trail.length) * 0.45})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x, b.y - b.z); ctx.lineTo(a.x, a.y - a.z); ctx.stroke();
  }
  ctx.restore();
  // Ground shadow shrinks as the ball rises.
  const sh = Math.max(0.35, 1 - z / 160);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, BALL.radius * sh, (BALL.radius * 0.45) * sh, 0, 0, Math.PI * 2); ctx.fill();
  // The ball itself, lifted by its height.
  const by = y - z;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.arc(x, by, BALL.radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(x - 2.5, by - 2, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 3.5, by + 2.5, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 1, by - 4.5, 1.6, 0, Math.PI * 2); ctx.fill();
}
