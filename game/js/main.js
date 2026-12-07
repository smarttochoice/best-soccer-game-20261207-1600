// VOLTA ARENA — boot + game loop + wiring.
// Owns the world object every other file reads: players, ball, match,
// crowd and input. The loop: read input → drive the controlled player →
// drive the AI → move the ball → test for goals and tackles → draw.
import { CANVAS_W, CANVAS_H, PITCH, PLAYER, TEAMS } from './config.js';
import { Player } from './players.js';
import { Ball } from './ball.js';
import { Match, kickoffSpots } from './match.js';
import { Crowd } from './crowd.js';
import { Input } from './input.js';
import { driveAI } from './ai.js';
import { doPass, doShoot } from './passing.js';
import { applyShot, drawScene } from './ui.js';
import { unlockAudio, sfxKick, sfxWhistle, sfxCheer, sfxClick, setMuted, isMuted, startCrowdBed } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const input = new Input(canvas);
const world = {
  players: [],
  ball: new Ball(),
  match: new Match(),
  crowd: new Crowd(7),
  frozen: false,
  t: 0,
  // Hooks the action files call back into.
  onPass(from, target) {
    world.match.recordPass(from.team);
    sfxKick(0.6);
  },
  onShoot(from) {
    world.match.recordShot(from.team);
    sfxKick(1);
  },
  pass(from) {
    const aim = from.team === 'home'
      ? { x: PITCH.x + PITCH.w, y: PITCH.y + PITCH.h / 2 }
      : { x: PITCH.x, y: PITCH.y + PITCH.h / 2 };
    doPass(world, from, aim.x, aim.y);
  },
  shoot(from) { doShoot(world, from); },
};

// Build both squads: GK, DF, DF, FW, FW.
for (const team of ['home', 'away']) {
  for (let i = 0; i < 5; i++) world.players.push(new Player(team, i));
}

function controlledPlayer() {
  return world.players.find((p) => p.controlled) ?? null;
}

// The human drives the teammate nearest the ball on their team; when
// possession changes, control follows the ball.
function refreshControl() {
  const { ball, match } = world;
  if (match.state !== 'play') return;
  const mine = world.players.filter((p) => p.team === 'home' && p.role !== 'GK');
  const hasBall = ball.owner && ball.owner.team === 'home';
  let pick;
  if (hasBall) pick = ball.owner;
  else {
    pick = mine.reduce((a, b) =>
      Math.hypot(a.x - ball.x, a.y - ball.y) < Math.hypot(b.x - ball.x, b.y - ball.y) ? a : b);
  }
  for (const p of world.players) p.controlled = p === pick;
}

function newKickoff() {
  kickoffSpots(world.match, world.players, world.ball);
  refreshControl();
}

function onGoal(scoredIn) {
  // scoredIn: which goal the ball entered ('home' = left goal).
  const scoringTeam = scoredIn === 'home' ? 'away' : 'home';
  const scorer = world.ball.lastTouch;
  const name = scorer ? `${TEAMS[scoringTeam].name} #${scorer.id}` : TEAMS[scoringTeam].name;
  world.match.goal(scoringTeam, name);
  world.crowd.goalWave();
  sfxCheer();
  sfxWhistle(false);
  world.ball.owner = null;
  for (const p of world.players) p.hasBall = false;
}

// A tackle: anyone close enough to the carrier wins a loose ball.
function trySteals() {
  const { ball } = world;
  if (!ball.owner) return;
  for (const p of world.players) {
    if (p.canSteal(ball)) {
      const carrier = ball.owner;
      carrier.hasBall = false;
      ball.owner = p;
      p.hasBall = true;
      p.immune = 0.7;
      p.stealTimer = PLAYER.stealCooldown;
      p.flash = 0.35;
      ball.lastTouch = p;
      sfxKick(0.4);
      refreshControl();
      return;
    }
  }
}

// A loose ball is picked up by the first player who reaches it.
function tryPickup() {
  const { ball } = world;
  if (ball.owner || ball.z > 30 || ball.speed() > 420) return;
  for (const p of world.players) {
    if (Math.hypot(p.x - ball.x, p.y - ball.y) < PLAYER.radius + 12) {
      ball.owner = p;
      p.hasBall = true;
      p.immune = 0.7;
      ball.lastTouch = p;
      refreshControl();
      return;
    }
  }
}

function step(dt) {
  const { match, ball, crowd } = world;
  world.t += dt;
  crowd.update(dt, ball.speed());

  // Menu keys work in every state.
  if (input.consumeMute()) { setMuted(!isMuted()); }
  if (match.state === 'title') {
    if (input.consumeStart() || input.consumeClick()) {
      unlockAudio(); startCrowdBed(); sfxClick();
      match.startMatch();
      newKickoff();
      sfxWhistle(false);
    }
    return;
  }
  if (match.state === 'fulltime') {
    if (input.consumeRestart()) {
      sfxClick();
      match.startMatch();
      newKickoff();
      sfxWhistle(false);
    }
    return;
  }

  const transition = match.update(dt, ball);
  if (transition === 'play') { newKickoff(); sfxWhistle(false); }
  if (transition === 'kickoff') newKickoff();
  if (transition === 'fulltime') { sfxWhistle(true); return; }
  if (match.state !== 'play') return;

  // --- the human's player ---
  const me = controlledPlayer();
  if (me) {
    const mv = input.moveVector();
    me.drive(mv.x, mv.y, dt, input.sprint);
    me.update(dt);
    // A click is consumed whether or not it does anything: a stale click
    // must never fire a pass a second later, after a tackle.
    const click = input.consumeClick();
    if (click && ball.owner === me) {
      // Click near their goal while close = shoot; otherwise pass that way.
      const goalX = PITCH.x + PITCH.w;
      const nearGoal = Math.abs(me.x - goalX) < 300;
      const clickedGoalSide = click.x > PITCH.x + PITCH.w * 0.8;
      if (nearGoal && clickedGoalSide) doShoot(world, me);
      else doPass(world, me, click.x, click.y);
    }
    if (input.consumeShoot() && ball.owner === me) doShoot(world, me);
    if (input.consumeThrough() && ball.owner === me) doPass(world, me, 0, 0, true);
  } else {
    input.consumeClick(); input.consumeShoot(); input.consumeThrough();
  }

  // --- everyone else thinks ---
  for (const p of world.players) {
    if (p.controlled) continue;
    driveAI(p, dt, world);
  }

  // --- the ball ---
  const prevOwner = ball.owner;
  ball.update(dt);
  if (prevOwner && ball.owner !== prevOwner) { /* possession changed hands */ }
  for (const p of world.players) p.hasBall = ball.owner === p;
  trySteals();
  tryPickup();

  // --- did it cross the line? ---
  const crossed = ball.crossedLine();
  if (crossed) onGoal(crossed);
}

let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!world.frozen) step(dt);
  drawScene(ctx, world, world.t);
  frames++;
  if (world.shotMode && frames >= 4) window.__shotReady = true;
  requestAnimationFrame(frame);
}

// Staged screenshot mode: ?shot=start|play|goal|end (&seed= for the crowd).
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  world.shotMode = shot;
  applyShot(world, shot);
  // The crowd bed never starts in a staged shot: silence is fine.
} else {
  world.match.state = 'title';
  for (const p of world.players) p.placeAtKickoff(p.team === 'home');
  world.ball.reset();
}

// Debug/test hook: the play-test drives the world through this handle
// (start the match, move the ball, read the score). Harmless in play.
window.__volta = world;

requestAnimationFrame(frame);
