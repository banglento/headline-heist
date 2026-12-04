// The screenshot scenes behind ?shot=start|play|combo|end. Each one drives the real
// rules — typing letters through the bank, submitting through the dictionary — so the
// frame is what a short game really looks like, and the same seed always gives the
// same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Type a whole word letter by letter through the world's bank rules. */
function typeWord(world, word) {
  for (const ch of word) world.typeLetter(ch);
}

/** Play a fixed little newsroom session: score some words, leave one half-typed. */
function playSession(world, words, halfTyped) {
  for (const word of words) {
    typeWord(world, word);
    world.submit();
  }
  if (halfTyped) typeWord(world, halfTyped);
  // Let the newest popup and feedback settle into the frame.
  for (let index = 0; index < 20; index += 1) world.step(1 / 60);
}

/**
 * Set `world` to the named scene (start, play, combo or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  // A fixed first headline keeps every scene on the same front page: the baker's.
  world.setHeadline(0);
  if (name === 'play') {
    playSession(world, ['BREAD', 'BAKER'], 'MOR');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'combo') {
    // Two scored words have pushed the combo to x3; a third sits typed and ready.
    playSession(world, ['BREAD', 'BAKER'], 'BREAK');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // Three scored words retire the headline; the clock then retires the player.
    playSession(world, ['BREAD', 'BAKER', 'BREAK'], null);
    world.state.timeLeft = 0;
    world.state.over = true;
    world.state.stampTimer = 0;
    world.state.popups = [];
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
