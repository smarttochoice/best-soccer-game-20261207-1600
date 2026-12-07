// The pitch: mown stripes, marked areas, and both goals with nets.
// Everything here is drawn once per frame from the same geometry the
// physics uses, so what you see is where the ball can go.
import { PITCH, GOAL_HALF, GOAL_DEPTH, PALETTE } from './config.js';

export function drawPitch(ctx) {
  const { x, y, w, h } = PITCH;
  const cx = x + w / 2, cy = y + h / 2;
  // Mown stripes.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.grassA : PALETTE.grassB;
    ctx.fillRect(x + (w / stripes) * i, y, w / stripes + 1, h);
  }
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  // Halfway line + centre circle + spot.
  ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + h); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.line;
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  // Penalty + six-yard boxes, both ends.
  for (const side of [0, 1]) {
    const gx = side === 0 ? x : x + w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? x : x + w - 150, cy - 130, 150, 260);
    ctx.strokeRect(side === 0 ? x : x + w - 62, cy - 78, 62, 156);
    ctx.beginPath(); ctx.arc(side === 0 ? x + 105 : x + w - 105, cy, 3, 0, Math.PI * 2); ctx.fill();
    // Penalty arc.
    ctx.beginPath();
    ctx.arc(side === 0 ? x + 105 : x + w - 105, cy, 72,
      side === 0 ? -0.93 : Math.PI - 0.93, side === 0 ? 0.93 : Math.PI + 0.93);
    ctx.stroke();
    // Corner arcs.
    for (const cornerY of [y, y + h]) {
      ctx.beginPath();
      ctx.arc(gx, cornerY, 14, side === 0 ? (cornerY === y ? 0 : -Math.PI / 2) : (cornerY === y ? Math.PI / 2 : Math.PI), side === 0 ? (cornerY === y ? Math.PI / 2 : 0) : (cornerY === y ? Math.PI : Math.PI * 1.5));
      ctx.stroke();
    }
    void dir;
  }
  drawGoal(ctx, x, cy, -1);
  drawGoal(ctx, x + w, cy, 1);
}

// One goal: white posts, a net that sticks out past the line, and mesh.
function drawGoal(ctx, lineX, cy, facing) {
  const top = cy - GOAL_HALF, bot = cy + GOAL_HALF;
  const out = lineX + facing * GOAL_DEPTH;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(Math.min(lineX, out), top, GOAL_DEPTH, GOAL_HALF * 2);
  // Net mesh.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gy = top + (GOAL_HALF * 2 * i) / 4;
    ctx.beginPath(); ctx.moveTo(lineX, gy); ctx.lineTo(out, gy); ctx.stroke();
  }
  for (let i = 0; i <= 2; i++) {
    const gx = lineX + (facing * GOAL_DEPTH * i) / 2;
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bot); ctx.stroke();
  }
  // Posts + crossbar.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lineX, top); ctx.lineTo(out, top); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lineX, bot); ctx.lineTo(out, bot); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lineX, top); ctx.lineTo(lineX, bot); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(lineX, top, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(lineX, bot, 4, 0, Math.PI * 2); ctx.fill();
}
