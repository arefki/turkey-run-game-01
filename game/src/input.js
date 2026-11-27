// Keyboard + mouse + touch input for Turkey Run. The game reads actions, never raw
// keys: each frame the loop takes the actions pressed since the last frame, and the
// slide key is read as a held state. Space, ArrowUp and a click all jump; ArrowDown
// and S slide; P pauses; R restarts; M mutes the sounds.
export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_RESTART = 8;
export const ACTION_MUTE = 16;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);

export function createInput(canvas) {
  let queued = 0;
  let sliding = false;

  function press(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code)) {
      press(ACTION_JUMP | ACTION_CONFIRM);
      event.preventDefault();
    } else if (SLIDE_KEYS.has(event.code)) {
      sliding = true;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      press(ACTION_PAUSE);
    } else if (event.code === 'KeyR') {
      press(ACTION_RESTART);
    } else if (event.code === 'KeyM') {
      press(ACTION_MUTE);
    } else if (event.code === 'Enter') {
      press(ACTION_CONFIRM);
    }
  }

  function onKeyUp(event) {
    if (SLIDE_KEYS.has(event.code)) sliding = false;
  }

  function onPointer(event) {
    event.preventDefault();
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    /** Actions pressed since the last call, then cleared. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    /** True while a slide key is held down. */
    isSliding() {
      return sliding;
    },
  };
}
