// Keyboard and pointer input. Letters, Backspace and Enter are queued as events the loop
// drains once a frame, so a fast typist never loses a keystroke between frames; Space
// and clicks are one-shot confirm presses (start, restart), and P or Escape pauses.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let actions = 0;
  const keys = [];

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      // Holding Backspace should keep deleting; letter repeats are ignored on purpose.
      if (event.code === 'Backspace') keys.push({ type: 'backspace' });
      event.preventDefault();
      return;
    }
    if (event.code === 'Backspace') keys.push({ type: 'backspace' });
    else if (event.code === 'Enter') keys.push({ type: 'submit' });
    else if (event.code === 'Space' && keys.length === 0) actions |= ACTION_CONFIRM;
    else if (PAUSE.has(event.code)) actions |= ACTION_PAUSE;
    else if (/^Key[A-Z]$/.test(event.code)) keys.push({ type: 'letter', ch: event.code.slice(3) });
    else if (event.code === 'Delete') keys.push({ type: 'clear' });
    else return;
    event.preventDefault();
  });
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_CONFIRM;
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The queued typing events since the last call, in the order they were pressed. */
    takeKeys() {
      return keys.splice(0, keys.length);
    },
  };
}
