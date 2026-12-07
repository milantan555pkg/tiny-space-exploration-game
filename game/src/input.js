// Stellar Cartographer — keyboard input: which keys are held, and which were
// just pressed this frame (for one-shot actions like scan and restart).

const HELD = new Set();
const PRESSED = new Set();

const ALIASES = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Space: 'brake',
  KeyE: 'scan',
  Enter: 'start',
  KeyR: 'restart',
  KeyP: 'pause',
  KeyM: 'map',
};

export function bindInput() {
  window.addEventListener('keydown', (event) => {
    const name = ALIASES[event.code];
    if (!name) return;
    event.preventDefault();
    if (!HELD.has(name)) PRESSED.add(name);
    HELD.add(name);
  });
  window.addEventListener('keyup', (event) => {
    const name = ALIASES[event.code];
    if (!name) return;
    HELD.delete(name);
  });
  window.addEventListener('blur', () => {
    HELD.clear();
  });
}

export function isHeld(name) {
  return HELD.has(name);
}

export function wasPressed(name) {
  return PRESSED.has(name);
}

// Called once per frame, after the world has read the presses.
export function endFrameInput() {
  PRESSED.clear();
}
