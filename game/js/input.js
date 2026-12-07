// Input: keyboard (WASD/arrows to move, Shift to sprint, Space to shoot,
// Q for a through ball, R to restart, M to mute) and mouse (click to pass
// toward the click, or click a menu button). All coordinates are canvas
// coordinates; the page scales the canvas with CSS.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, down: false };
    this.clicked = null; // {x, y} of the last click, consumed once
    this.shootPressed = false;
    this.throughPressed = false;
    this.restartPressed = false;
    this.mutePressed = false;
    this.startPressed = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.key.toLowerCase());
      if (e.key === ' ') this.shootPressed = true;
      if (e.key.toLowerCase() === 'q') this.throughPressed = true;
      if (e.key.toLowerCase() === 'r') this.restartPressed = true;
      if (e.key.toLowerCase() === 'm') this.mutePressed = true;
      if (e.key === 'Enter') this.startPressed = true;
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.clicked = {
        x: ((e.clientX - r.left) / r.width) * canvas.width,
        y: ((e.clientY - r.top) / r.height) * canvas.height,
      };
      this.mouse.down = true;
    });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
  }

  // Movement vector from WASD / arrows, normalised.
  moveVector() {
    let x = 0, y = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    const len = Math.hypot(x, y);
    if (len === 0) return { x: 0, y: 0 };
    return { x: x / len, y: y / len };
  }

  get sprint() { return this.keys.has('shift'); }

  consumeClick() { const c = this.clicked; this.clicked = null; return c; }
  consumeShoot() { const v = this.shootPressed; this.shootPressed = false; return v; }
  consumeThrough() { const v = this.throughPressed; this.throughPressed = false; return v; }
  consumeRestart() { const v = this.restartPressed; this.restartPressed = false; return v; }
  consumeMute() { const v = this.mutePressed; this.mutePressed = false; return v; }
  consumeStart() { const v = this.startPressed; this.startPressed = false; return v; }
}
