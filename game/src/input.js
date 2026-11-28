// Keyboard and mouse input, read once per frame by main.js.
// Space / ArrowUp / W: jump. ArrowDown / S: duck. Shift: burst of speed.
// Enter or click: confirm (start, restart). P or Escape: pause. M: mute.

export const ACTION_JUMP = 'jump';
export const ACTION_DUCK = 'duck';
export const ACTION_BURST = 'burst';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';

const KEY_ACTIONS = {
  Space: ACTION_JUMP,
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  ArrowDown: ACTION_DUCK,
  KeyS: ACTION_DUCK,
  ShiftLeft: ACTION_BURST,
  ShiftRight: ACTION_BURST,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
};

export function createInput(target) {
  const held = new Set();
  const pressed = new Set();

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (action === undefined) return;
    event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action !== undefined) held.delete(action);
  }

  function onPointerDown(event) {
    // Click (or tap) jumps while playing, confirms on menus.
    event.preventDefault();
    pressed.add(event.clientY > window.innerHeight * 0.72 ? ACTION_DUCK : ACTION_JUMP);
    pressed.add(ACTION_CONFIRM);
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointerdown', onPointerDown);

  return {
    /** True while the key/button is held down. */
    isHeld(action) {
      return held.has(action);
    },
    /** True only on the frame the key/button went down. */
    wasPressed(action) {
      return pressed.has(action);
    },
    /** Call at the end of each frame: a press counts for one frame only. */
    endFrame() {
      pressed.clear();
    },
  };
}
