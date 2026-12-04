// The game's rules and state, with no drawing and no browser in it: the headline's letter
// bank, the word being typed, scoring, the combo, the clock and the moment one headline
// is retired and the presses roll in the next. step() advances timers; the typing and
// submit functions return what happened as bit flags so the caller can react.
import {
  BANK_LOW, COMBO_MAX, POINTS_PER_LETTER, POPUP_SECONDS, RARE_TIME_BONUS,
  ROUND_SECONDS, WORDS_PER_HEADLINE,
} from './config.js';
import { HEADLINES, RARE_LETTERS, isWord } from './words.js';

export const EVENT_SCORED = 1;
export const EVENT_REJECTED = 2;
export const EVENT_NEW_HEADLINE = 4;
export const EVENT_OVER = 8;
export const EVENT_DENIED = 16;

/** Letter counts of a headline, spaces ignored: the bank a player spends from. */
export function countLetters(text) {
  const counts = {};
  for (const ch of text) {
    if (ch >= 'A' && ch <= 'Z') counts[ch] = (counts[ch] ?? 0) + 1;
  }
  return counts;
}

export function createWorld(random) {
  const state = {
    timeLeft: ROUND_SECONDS,
    score: 0,
    combo: 1,
    bestCombo: 1,
    headlineIndex: 0,
    headline: HEADLINES[0],
    bank: countLetters(HEADLINES[0]),
    bankTotal: 0,
    typed: '',
    wordsThisHeadline: 0,
    found: [],
    feedback: { kind: 'info', text: '', timer: 0 },
    popups: [],
    stampTimer: 0,
    rejectTimer: 0,
    deniedTimer: 0,
    shakeTimer: 0,
    over: false,
  };
  state.bankTotal = Object.values(state.bank).reduce((sum, n) => sum + n, 0);

  function setFeedback(kind, text) {
    state.feedback = { kind, text, timer: POPUP_SECONDS };
  }

  function nextHeadline() {
    let next = Math.floor(random() * HEADLINES.length);
    if (next === state.headlineIndex) next = (next + 1) % HEADLINES.length;
    state.headlineIndex = next;
    state.headline = HEADLINES[next];
    state.bank = countLetters(state.headline);
    state.bankTotal = Object.values(state.bank).reduce((sum, n) => sum + n, 0);
    state.typed = '';
    state.wordsThisHeadline = 0;
    state.stampTimer = 0.9;
  }

  function reset() {
    state.timeLeft = ROUND_SECONDS;
    state.score = 0;
    state.combo = 1;
    state.bestCombo = 1;
    state.found = [];
    state.popups = [];
    state.feedback = { kind: 'info', text: '', timer: 0 };
    state.over = false;
    state.headlineIndex = Math.floor(random() * HEADLINES.length);
    state.headline = HEADLINES[state.headlineIndex];
    state.bank = countLetters(state.headline);
    state.bankTotal = Object.values(state.bank).reduce((sum, n) => sum + n, 0);
    state.typed = '';
    state.wordsThisHeadline = 0;
    state.stampTimer = 0.9;
    state.rejectTimer = 0;
    state.deniedTimer = 0;
    state.shakeTimer = 0;
  }

  /** Letters of `ch` still free: in the bank, minus the ones already sitting in the typed word. */
  function available(ch) {
    let used = 0;
    for (const c of state.typed) if (c === ch) used += 1;
    return (state.bank[ch] ?? 0) - used;
  }

  /** Type one letter into the current word. Denied (EVENT_DENIED) when the bank has none left. */
  function typeLetter(ch) {
    if (state.over) return 0;
    if (available(ch) <= 0) {
      state.deniedTimer = 0.35;
      return EVENT_DENIED;
    }
    state.typed += ch;
    return 0;
  }

  function backspace() {
    state.typed = state.typed.slice(0, -1);
  }

  function clearTyped() {
    state.typed = '';
  }

  /**
   * Score the typed word. A real dictionary word of 3+ letters built from bank letters
   * scores and spends those letters for good; anything else is stamped and rejected,
   * and the combo falls back to x1.
   */
  function submit() {
    if (state.over) return 0;
    const word = state.typed;
    if (word.length < 3) {
      state.combo = 1;
      state.shakeTimer = 0.4;
      setFeedback('bad', 'TOO SHORT — three letters or more');
      return EVENT_REJECTED;
    }
    if (!isWord(word)) {
      state.combo = 1;
      state.rejectTimer = 0.9;
      setFeedback('bad', `${word} — not in our dictionary`);
      // The cuttings fall off the desk: a refused word is cleared, its letters unspent.
      state.typed = '';
      return EVENT_REJECTED;
    }
    const lengthBonus = word.length >= 5 ? (word.length - 4) * 15 : 0;
    const points = (word.length * POINTS_PER_LETTER + lengthBonus) * state.combo;
    let rareCount = 0;
    for (const ch of new Set(word)) if (RARE_LETTERS.has(ch)) rareCount += 1;
    const timeBonus = rareCount * RARE_TIME_BONUS;
    if (timeBonus > 0) state.timeLeft = Math.min(ROUND_SECONDS, state.timeLeft + timeBonus);

    for (const ch of word) {
      state.bank[ch] -= 1;
      state.bankTotal -= 1;
    }
    state.score += points;
    state.found.push({ word, points });
    state.popups.push({
      text: `+${points}`,
      word,
      timer: POPUP_SECONDS,
      drift: random() * 60 - 30,
    });
    setFeedback('good', timeBonus > 0 ? `${word} scores ${points} — rare letters buy +${timeBonus}s` : `${word} scores ${points}`);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.combo = Math.min(COMBO_MAX, state.combo + 1);
    state.typed = '';
    state.wordsThisHeadline += 1;

    let events = EVENT_SCORED;
    if (state.wordsThisHeadline >= WORDS_PER_HEADLINE || state.bankTotal < BANK_LOW) {
      nextHeadline();
      events |= EVENT_NEW_HEADLINE;
    }
    return events;
  }

  /** Advance the clock and every timer by one fixed step. */
  function step(dt) {
    if (state.over) return 0;
    state.timeLeft -= dt;
    if (state.feedback.timer > 0) state.feedback.timer = Math.max(0, state.feedback.timer - dt);
    if (state.stampTimer > 0) state.stampTimer = Math.max(0, state.stampTimer - dt);
    if (state.rejectTimer > 0) state.rejectTimer = Math.max(0, state.rejectTimer - dt);
    if (state.deniedTimer > 0) state.deniedTimer = Math.max(0, state.deniedTimer - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    for (const popup of state.popups) popup.timer -= dt;
    state.popups = state.popups.filter((popup) => popup.timer > 0);
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      return EVENT_OVER;
    }
    return 0;
  }

  /** Force a specific headline and a full bank (screenshot scenes open on a fixed front page). */
  function setHeadline(index) {
    state.headlineIndex = index;
    state.headline = HEADLINES[index];
    state.bank = countLetters(state.headline);
    state.bankTotal = Object.values(state.bank).reduce((sum, n) => sum + n, 0);
    state.typed = '';
    state.wordsThisHeadline = 0;
    state.stampTimer = 0;
  }

  reset();
  return { state, reset, step, typeLetter, backspace, clearTyped, submit, available, setHeadline };
}
