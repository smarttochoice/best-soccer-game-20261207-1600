// The match: clock, score, kickoff, goals and full time.
// One state machine, driven by the clock: title → kickoff → play →
// goal → kickoff → … → fulltime. A match can end, and it shows it.
import { MATCH_SECONDS, GOAL_BANNER_MS, KICKOFF_MS, PITCH } from './config.js';

export class Match {
  constructor() {
    this.reset();
  }

  reset() {
    this.state = 'title'; // title | kickoff | play | goal | fulltime
    this.clock = 0; // seconds elapsed
    this.scoreHome = 0;
    this.scoreAway = 0;
    this.shotsHome = 0;
    this.shotsAway = 0;
    this.passesHome = 0;
    this.passesAway = 0;
    this.stateTimer = 0;
    this.goalScorer = null; // 'home' | 'away' | null
    this.lastGoalText = '';
    this.kickoffTeam = 'home';
    this.possessionHome = 0; // seconds the home team held the ball
  }

  startMatch() {
    this.reset();
    this.state = 'kickoff';
    this.stateTimer = KICKOFF_MS / 1000;
    this.kickoffTeam = 'home';
  }

  // The clock only runs while the ball is in play.
  update(dt, ball) {
    if (this.state === 'play') {
      this.clock += dt;
      if (ball.owner) {
        if (ball.owner.team === 'home') this.possessionHome += dt; else this.possessionHome -= dt;
      }
      if (this.clock >= MATCH_SECONDS) {
        this.clock = MATCH_SECONDS;
        this.state = 'fulltime';
        this.stateTimer = 0;
        return 'fulltime';
      }
    } else if (this.state === 'kickoff' || this.state === 'goal') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        if (this.state === 'kickoff') { this.state = 'play'; return 'play'; }
        // After a goal celebration, back to kickoff for the conceding team.
        this.state = 'kickoff';
        this.stateTimer = KICKOFF_MS / 1000;
        return 'kickoff';
      }
    }
    return null;
  }

  goal(team, scorerName) {
    if (team === 'home') this.scoreHome++; else this.scoreAway++;
    this.goalScorer = team;
    this.lastGoalText = scorerName ? `GOAL! ${scorerName}` : 'GOAL!';
    this.state = 'goal';
    this.stateTimer = GOAL_BANNER_MS / 1000;
    this.kickoffTeam = team === 'home' ? 'away' : 'home';
    return this.lastGoalText;
  }

  recordShot(team) { if (team === 'home') this.shotsHome++; else this.shotsAway++; }
  recordPass(team) { if (team === 'home') this.passesHome++; else this.passesAway++; }

  clockText() {
    const s = Math.floor(this.clock);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  scoreText() { return `${this.scoreHome} – ${this.scoreAway}`; }

  resultText() {
    if (this.scoreHome > this.scoreAway) return 'VOLTA REDS WIN!';
    if (this.scoreAway > this.scoreHome) return 'AZURE FC WIN!';
    return 'IT\'S A DRAW!';
  }

  possessionPct() {
    if (this.clock <= 0) return 50;
    return Math.round(50 + 50 * (this.possessionHome / this.clock));
  }
}

// Where the ball and players go for a kickoff after a goal or at the start.
export function kickoffSpots(match, players, ball) {
  for (const p of players) p.placeAtKickoff(p.team === 'home');
  const cx = PITCH.x + PITCH.w / 2, cy = PITCH.y + PITCH.h / 2;
  ball.reset(cx, cy);
  // The kickoff team's forward starts on the ball.
  const taker = players.find((p) => p.team === match.kickoffTeam && p.role === 'FW');
  if (taker) {
    taker.x = cx - (taker.team === 'home' ? 26 : -26);
    taker.y = cy;
    ball.owner = taker;
    taker.hasBall = true;
    taker.immune = 0.7; // a first touch you can actually use
  }
}
