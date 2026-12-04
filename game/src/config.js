// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area shaped like a broadsheet page; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One round of Headline Heist, in seconds: long enough for four or five headlines. */
export const ROUND_SECONDS = 150;

/** Words from one headline before the presses roll a fresh one in. */
export const WORDS_PER_HEADLINE = 3;

/** A headline is also retired early when its letter bank drops below this many tiles. */
export const BANK_LOW = 7;

/** Points for one letter of a scored word, before the length bonus and the combo. */
export const POINTS_PER_LETTER = 10;

/** Extra seconds a rare letter (J, Q, X, Z) in a scored word buys back. */
export const RARE_TIME_BONUS = 2;

/** The combo multiplier climbs one step per scored word in a row, up to this cap. */
export const COMBO_MAX = 5;

/** Seconds a floating score popup or a stamped verdict stays on screen. */
export const POPUP_SECONDS = 1.4;

export const PALETTE = {
  backdrop: '#17130d',
  paper: '#f4ead2',
  paperDark: '#e7d9b8',
  ink: '#221c12',
  muted: '#6f6350',
  rule: '#b8a888',
  stamp: '#b3352b',
  accent: '#1f6f6b',
  gold: '#c98f1b',
  good: '#2e7d32',
  bad: '#b3352b',
  tileA: '#fdf6df',
  tileB: '#f3e3c0',
  tileUsed: '#cbbd97',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'headline-heist.best';
