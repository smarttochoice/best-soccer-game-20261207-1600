// The brains: pressing, support runs, and the goalkeeper.
// One rule per role, all of it readable from the pitch: the nearest
// defenders press the ball carrier, teammates find space, the keeper
// tracks the ball and dives at shots.
import { PLAYER, PITCH, GOAL_HALF } from './config.js';

// Where a player should stand when its team does not have the ball:
// its formation slot, shifted toward the ball so the shape stays compact.
export function defensiveAnchor(p, ball, attackRight) {
  const shift = 0.22;
  const bx = (ball.x - (PITCH.x + PITCH.w / 2)) / PITCH.w;
  const by = (ball.y - (PITCH.y + PITCH.h / 2)) / PITCH.h;
  const fx = attackRight ? p.slot.x : 1 - p.slot.x;
  const ax = PITCH.x + (fx + bx * shift) * PITCH.w;
  const ay = PITCH.y + (p.slot.y + by * shift * 0.6) * PITCH.h;
  return { x: ax, y: ay };
}

// Where a teammate should stand when its team has the ball: push up and
// spread out, opening a passing lane away from the carrier.
export function attackingAnchor(p, ball, attackRight, carrier) {
  const fx = attackRight ? p.slot.x : 1 - p.slot.x;
  let ax = PITCH.x + (fx + 0.18) * PITCH.w;
  let ay = PITCH.y + p.slot.y * PITCH.h;
  if (carrier && carrier.id === p.id) return { x: p.x, y: p.y };
  // Drift away from the carrier so the pass has somewhere to go.
  const dx = p.homeX - (carrier ? carrier.x : ball.x);
  const dy = p.homeY - (carrier ? carrier.y : ball.y);
  const d = Math.hypot(dx, dy) || 1;
  ax = p.homeX + (dx / d) * 55;
  ay = p.homeY + (dy / d) * 45;
  return { x: ax, y: ay };
}

// Drive one AI player for a frame. `ctx` carries the world the decision
// needs: ball, both teams, who has the ball, and the controlled player.
export function driveAI(p, dt, w) {
  const { ball } = w;
  const myGoalX = p.team === 'home' ? PITCH.x : PITCH.x + PITCH.w;
  const attackRight = p.team === 'home';
  const theirGoalX = p.team === 'home' ? PITCH.x + PITCH.w : PITCH.x;
  const goalY = PITCH.y + PITCH.h / 2;

  if (p.role === 'GK') {
    // Keeper: shuffle along the goal line tracking the ball, dive at shots.
    const tx = myGoalX + (p.team === 'home' ? 14 : -14);
    let ty = goalY + (ball.y - goalY) * 0.42;
    ty = Math.max(goalY - GOAL_HALF - 6, Math.min(goalY + GOAL_HALF + 6, ty));
    if (p.dive > 0) {
      p.vx = 0; p.vy = p.diveDir * 420;
      p.update(dt);
      return;
    }
    // A shot on target while the ball is loose: charge it down.
    if (!ball.owner && ball.speed() > 480) {
      const towardUs = p.team === 'home' ? ball.vx < 0 : ball.vx > 0;
      const onTarget = Math.abs(ball.y - goalY) < GOAL_HALF + 20;
      if (towardUs && onTarget && Math.abs(ball.x - myGoalX) < 320) {
        p.steer(ball.x, ball.y, dt, PLAYER.walk * 1.35);
        p.update(dt);
        return;
      }
    }
    p.steer(tx, ty, dt, PLAYER.walk * 0.9);
    p.update(dt);
    return;
  }

  const weHaveIt = ball.owner && ball.owner.team === p.team;
  const theyHaveIt = ball.owner && ball.owner.team !== p.team;

  if (weHaveIt) {
    if (ball.owner.id === p.id) {
      // AI carrier: dribble up the pitch toward their goal, away from the press.
      const presser = nearestOpponent(p, w);
      let tx = theirGoalX, ty = goalY;
      if (presser) {
        const away = Math.atan2(p.y - presser.y, p.x - presser.x);
        tx = p.x + Math.cos(away) * 120 + (attackRight ? 90 : -90);
        ty = p.y + Math.sin(away) * 120;
      }
      // Shoot when close enough to their goal.
      if (Math.abs(p.x - theirGoalX) < 260 && Math.abs(p.y - goalY) < 150) {
        w.shoot(p);
        return;
      }
      // Pass when a presser is right on top of us.
      if (presser && Math.hypot(presser.x - p.x, presser.y - p.y) < 55) {
        w.pass(p);
        return;
      }
      p.steer(tx, ty, dt, PLAYER.walk * 0.95);
    } else {
      const a = attackingAnchor(p, ball, attackRight, ball.owner);
      p.steer(a.x, a.y, dt, PLAYER.walk * 0.85);
    }
    p.update(dt);
    return;
  }

  if (theyHaveIt) {
    // Press: the two nearest outfielders close the carrier down.
    const mates = w.players.filter((q) => q.team === p.team && q.role !== 'GK' && !q.controlled);
    const sorted = [...mates].sort((a, b) =>
      Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
    const rank = sorted.indexOf(p);
    if (rank === 0) {
      // Press, but not faster than a dribbler can escape: the carrier
      // keeps a step if they move first.
      p.steer(ball.x, ball.y, dt, PLAYER.sprint * 0.82);
    } else if (rank === 1) {
      // Second presser cuts the passing lane: stand between carrier and goal.
      const gx = (ball.x + theirGoalX) / 2, gy = (ball.y + goalY) / 2;
      p.steer(gx, gy, dt, PLAYER.walk);
    } else {
      const a = defensiveAnchor(p, ball, attackRight);
      p.steer(a.x, a.y, dt, PLAYER.walk * 0.8);
    }
    p.update(dt);
    return;
  }

  // Loose ball: nearest outfielder of each team chases it, the rest hold shape.
  const mates = w.players.filter((q) => q.team === p.team && q.role !== 'GK' && !q.controlled);
  const sorted = [...mates].sort((a, b) =>
    Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  if (sorted[0] === p) p.steer(ball.x, ball.y, dt, PLAYER.sprint * 0.82);
  else {
    const a = defensiveAnchor(p, ball, attackRight);
    p.steer(a.x, a.y, dt, PLAYER.walk * 0.8);
  }
  p.update(dt);
}

function nearestOpponent(p, w) {
  let best = null, bd = Infinity;
  for (const q of w.players) {
    if (q.team === p.team) continue;
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}
