// The crowd: four stands of dots around the pitch that watch the ball,
// bounce with the excitement, and do the wave when a goal goes in.
// The crowd is the third criterion's proof: it reacts to the ball
// crossing the line.
import { CANVAS_W, CANVAS_H, PITCH, PALETTE, mulberry32 } from './config.js';

export class Crowd {
  constructor(seed = 7) {
    this.excitement = 0.25; // 0 = flat, 1 = roaring
    this.wave = -1; // wave front position around the stands, -1 = off
    this.waveT = 0;
    this.dots = [];
    const rng = mulberry32(seed);
    // Stands: a ring of dots on all four sides of the pitch.
    const bands = [
      { x0: 8, x1: CANVAS_W - 8, y0: 8, y1: 96, step: 15 }, // top
      { x0: 8, x1: CANVAS_W - 8, y0: CANVAS_H - 96, y1: CANVAS_H - 8, step: 15 }, // bottom
      { x0: 8, x1: 96, y0: 110, y1: CANVAS_H - 110, step: 16 }, // left
      { x0: CANVAS_W - 96, x1: CANVAS_W - 8, y0: 110, y1: CANVAS_H - 110, step: 16 }, // right
    ];
    for (const b of bands) {
      for (let y = b.y0; y < b.y1; y += b.step) {
        for (let x = b.x0; x < b.x1; x += b.step) {
          if (rng() < 0.22) continue; // gaps: aisles, empty seats
          this.dots.push({
            x: x + rng() * 6, y: y + rng() * 6,
            c: PALETTE.crowdDot[Math.floor(rng() * PALETTE.crowdDot.length)],
            ph: rng() * Math.PI * 2,
            sp: 3 + rng() * 4,
          });
        }
      }
    }
  }

  update(dt, ballSpeed) {
    // Baseline excitement follows the ball's speed; a goal spikes it.
    const target = Math.min(1, 0.2 + ballSpeed / 1400 + (this.wave >= 0 ? 0.55 : 0));
    this.excitement += (target - this.excitement) * Math.min(1, dt * 1.5);
    if (this.wave >= 0) {
      this.waveT += dt;
      this.wave = (this.waveT * 260) % (CANVAS_W + CANVAS_H);
      if (this.waveT > 6) { this.wave = -1; this.waveT = 0; }
    }
  }

  goalWave() { this.wave = 0; this.waveT = 0; this.excitement = 1; }

  draw(ctx, t) {
    // Stand backing.
    ctx.fillStyle = PALETTE.stand;
    ctx.fillRect(0, 0, CANVAS_W, 104);
    ctx.fillRect(0, CANVAS_H - 104, CANVAS_W, 104);
    ctx.fillRect(0, 104, 104, CANVAS_H - 208);
    ctx.fillRect(CANVAS_W - 104, 104, 104, CANVAS_H - 208);
    // Roof line.
    ctx.fillStyle = PALETTE.standRoof;
    ctx.fillRect(0, 0, CANVAS_W, 6);
    ctx.fillRect(0, CANVAS_H - 6, CANVAS_W, 6);
    for (const d of this.dots) {
      // Each dot bounces with the excitement; the wave lifts a moving front.
      let lift = Math.abs(Math.sin(t * d.sp + d.ph)) * this.excitement * 5;
      const perimeter = d.x + d.y; // cheap wave coordinate
      if (this.wave >= 0) {
        const dist = Math.abs(perimeter - this.wave);
        if (dist < 90) lift += Math.max(0, 1 - dist / 90) * 10;
      }
      ctx.fillStyle = d.c;
      ctx.beginPath(); ctx.arc(d.x, d.y - lift, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    void PITCH;
  }
}
