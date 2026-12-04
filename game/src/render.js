// Drawing only: the world's state and the current screen in, pixels out. The page is a
// broadsheet: cream paper, black ink, double rules under the masthead, the headline set
// in big serif, and the player's word assembled from cut-out ransom tiles — each letter
// on its own scrap of paper, tilted and tinted a little differently. The 1280x720 field
// is scaled to fit the window and centred.
import { FIELD, FONT, FONT_SANS, PALETTE, ROUND_SECONDS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TILE_COLORS = ['#fdf6df', '#f6e7c8', '#eef0da', '#f9e8e4', '#e8eef7', '#f4ead2'];

function tileColor(ch, salt) {
  return TILE_COLORS[(ch.charCodeAt(0) * 7 + salt * 13) % TILE_COLORS.length];
}

function tileTilt(ch, salt) {
  return (((ch.charCodeAt(0) * 31 + salt * 17) % 9) - 4) * 0.02;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font = FONT, bold = false) {
    context.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function rule(y, weight = 2) {
    context.fillStyle = PALETTE.ink;
    context.fillRect(48, y, FIELD.width - 96, weight);
  }

  function drawPaper() {
    context.fillStyle = PALETTE.paper;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.strokeStyle = PALETTE.rule;
    context.lineWidth = 3;
    context.strokeRect(18, 18, FIELD.width - 36, FIELD.height - 36);
  }

  function drawMasthead(state) {
    text('THE DAILY WORD', FIELD.width / 2, 62, 30, PALETTE.muted, 'center', FONT, true);
    text('HEADLINE HEIST', FIELD.width / 2, 118, 58, PALETTE.ink, 'center', FONT, true);
    rule(134, 4);
    rule(142, 1);
    // The clock as an ink bar that drains; under ten seconds it runs red.
    const fraction = state.timeLeft / ROUND_SECONDS;
    context.fillStyle = PALETTE.paperDark;
    context.fillRect(48, 154, FIELD.width - 96, 14);
    context.fillStyle = state.timeLeft <= 10 ? PALETTE.bad : PALETTE.accent;
    context.fillRect(48, 154, (FIELD.width - 96) * fraction, 14);
    text(`SCORE ${state.score}`, 48, 200, 30, PALETTE.ink, 'left', FONT_SANS, true);
    text(`${Math.ceil(state.timeLeft)}s LEFT`, FIELD.width / 2, 200, 30, state.timeLeft <= 10 ? PALETTE.bad : PALETTE.ink, 'center', FONT_SANS, true);
    text(state.combo > 1 ? `COMBO x${state.combo}` : 'COMBO x1', FIELD.width - 48, 200, 30, state.combo > 1 ? PALETTE.gold : PALETTE.muted, 'right', FONT_SANS, true);
  }

  function drawHeadline(state) {
    text("TODAY'S HEADLINE — CUT YOUR WORDS FROM IT", FIELD.width / 2, 244, 20, PALETTE.stamp, 'center', FONT_SANS, true);
    const words = state.headline.split(' ');
    const lines = [''];
    for (const word of words) {
      const trial = lines[lines.length - 1] === '' ? word : `${lines[lines.length - 1]} ${word}`;
      if (trial.length > 30 && lines[lines.length - 1] !== '') lines.push(word);
      else lines[lines.length - 1] = trial;
    }
    lines.forEach((line, index) => {
      text(line, FIELD.width / 2, 288 + index * 42, 38, PALETTE.ink, 'center', FONT, true);
    });
    return 288 + lines.length * 42;
  }

  function drawBank(state, topY) {
    const letters = Object.keys(state.bank).sort();
    const size = 46;
    const gap = 8;
    const totalWidth = letters.length * (size + gap) - gap;
    let x = (FIELD.width - totalWidth) / 2;
    const shake = state.deniedTimer > 0 ? Math.sin(state.deniedTimer * 60) * 4 : 0;
    for (const ch of letters) {
      const left = state.bank[ch];
      context.save();
      context.translate(x + size / 2 + shake, topY + size / 2);
      context.rotate(tileTilt(ch, 1));
      context.fillStyle = left > 0 ? tileColor(ch, 1) : PALETTE.tileUsed;
      context.fillRect(-size / 2, -size / 2, size, size);
      context.strokeStyle = PALETTE.rule;
      context.lineWidth = 1;
      context.strokeRect(-size / 2, -size / 2, size, size);
      context.restore();
      text(ch, x + size / 2 + shake, topY + size / 2 + 11, 28, left > 0 ? PALETTE.ink : PALETTE.muted, 'center', FONT, true);
      if (left > 1) {
        context.fillStyle = PALETTE.stamp;
        context.beginPath();
        context.arc(x + size - 4 + shake, topY + 4, 11, 0, Math.PI * 2);
        context.fill();
        text(String(left), x + size - 4 + shake, topY + 8, 15, '#ffffff', 'center', FONT_SANS, true);
      }
      x += size + gap;
    }
    text('letters left in the bank — spent letters are gone for this headline', FIELD.width / 2, topY + size + 28, 17, PALETTE.muted, 'center', FONT_SANS);
  }

  function drawTyped(state) {
    const topY = 486;
    text('YOUR CUT-OUT WORD', FIELD.width / 2, topY - 14, 19, PALETTE.muted, 'center', FONT_SANS, true);
    const word = state.typed;
    const size = 62;
    const gap = 8;
    const width = Math.max(word.length, 1) * (size + gap) - gap;
    let x = (FIELD.width - width) / 2;
    const shake = state.shakeTimer > 0 ? Math.sin(state.shakeTimer * 70) * 6 : 0;
    if (word.length === 0) {
      text('type a word…', FIELD.width / 2, topY + 44, 30, PALETTE.rule, 'center', FONT);
    }
    for (let index = 0; index < word.length; index += 1) {
      const ch = word[index];
      context.save();
      context.translate(x + size / 2 + shake, topY + size / 2);
      context.rotate(tileTilt(ch, index + 2));
      context.fillStyle = tileColor(ch, index + 2);
      context.fillRect(-size / 2, -size / 2, size, size);
      context.strokeStyle = PALETTE.rule;
      context.strokeRect(-size / 2, -size / 2, size, size);
      context.restore();
      text(ch, x + size / 2 + shake, topY + size / 2 + 14, 38, PALETTE.ink, 'center', FONT, true);
      x += size + gap;
    }
  }

  function drawFeedback(state) {
    if (state.feedback.timer > 0 && state.feedback.text !== '') {
      const color = state.feedback.kind === 'good' ? PALETTE.good : state.feedback.kind === 'bad' ? PALETTE.bad : PALETTE.muted;
      text(state.feedback.text, FIELD.width / 2, 606, 25, color, 'center', FONT_SANS, true);
    }
    // Only the newest popup is drawn: the feedback line and the EXTRA strip below
    // already keep the older scores on the page, and stacked popups garble each other.
    const popup = state.popups[state.popups.length - 1];
    if (popup) {
      const rise = (1.4 - popup.timer) * 22;
      context.globalAlpha = Math.min(1, popup.timer);
      text(`${popup.word}  ${popup.text}`, FIELD.width / 2 + popup.drift, 584 - rise, 30, PALETTE.gold, 'center', FONT_SANS, true);
      context.globalAlpha = 1;
    }
    if (state.rejectTimer > 0) {
      context.save();
      context.translate(FIELD.width - 196, 556);
      context.rotate(-0.2);
      context.strokeStyle = PALETTE.stamp;
      context.lineWidth = 4;
      context.strokeRect(-104, -28, 208, 56);
      text('REJECTED!', 0, 10, 28, PALETTE.stamp, 'center', FONT_SANS, true);
      context.restore();
    }
    if (state.stampTimer > 0) {
      context.save();
      context.translate(FIELD.width - 190, 268);
      context.rotate(-0.22);
      context.strokeStyle = PALETTE.stamp;
      context.lineWidth = 4;
      context.strokeRect(-118, -30, 236, 60);
      text('NEW HEADLINE!', 0, 11, 30, PALETTE.stamp, 'center', FONT_SANS, true);
      context.restore();
    }
  }

  function drawFoundStrip(state) {
    rule(632, 1);
    const recent = state.found.slice(-6);
    if (recent.length === 0) {
      text('EXTRA! EXTRA! — your stolen words will be printed here', FIELD.width / 2, 672, 20, PALETTE.muted, 'center', FONT);
      return;
    }
    const line = recent.map((entry) => `${entry.word} +${entry.points}`).join('   ·   ');
    text(`EXTRA!  ${line}`, FIELD.width / 2, 672, 22, PALETTE.ink, 'center', FONT, true);
  }

  function drawPanel(title, lines, prompt, titleSize = 54) {
    const width = 780;
    const height = 150 + lines.length * 36 + 84;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(23, 19, 13, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.paper;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.ink;
    context.lineWidth = 3;
    context.strokeRect(x, y, width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 84, titleSize, PALETTE.ink, 'center', FONT, true);
    lines.forEach((line, index) => {
      text(line.value, FIELD.width / 2, y + 150 + index * 36, 23, line.color ?? PALETTE.ink, 'center', line.font ?? FONT);
    });
    text(prompt, FIELD.width / 2, y + height - 34, 24, PALETTE.stamp, 'center', FONT_SANS, true);
  }

  const TITLE_LINES = [
    'Every word you play must be cut from today\'s headline —',
    'and every letter you spend is gone until the next one.',
    'Type a word of 3+ letters, press ENTER to score it.',
    'Longer words pay more. Streaks raise your COMBO.',
    'Rare letters J Q X Z buy back +2 seconds each.',
    'Three words retire a headline. The clock retires you.',
  ];

  /** Paint one frame: the broadsheet, then a panel for the screen the game is on. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.textBaseline = 'alphabetic';
    drawPaper();
    drawMasthead(state);
    const bankTop = drawHeadline(state) + 6;
    drawBank(state, bankTop);
    drawTyped(state);
    drawFeedback(state);
    drawFoundStrip(state);
    if (screen === SCREEN_TITLE) {
      const lines = TITLE_LINES.map((value) => ({ value }));
      lines.push({ value: best > 0 ? `Best score so far: ${best}` : 'No score yet — the presses are waiting.', color: PALETTE.muted });
      drawPanel('HEADLINE HEIST', lines, 'Press SPACE or click to start stealing');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('PAUSED', [{ value: 'The presses will wait for you.' }], 'Press P to resume');
    } else if (screen === SCREEN_OVER) {
      const bestWord = state.found.reduce((top, entry) => (entry.points > (top?.points ?? -1) ? entry : top), null);
      const lines = [
        { value: `Final score: ${state.score}` },
        { value: `Words stolen: ${state.found.length}   ·   Best combo: x${state.bestCombo}` },
        { value: bestWord ? `Biggest haul: ${bestWord.word} for ${bestWord.points}` : 'No words stolen this time.' },
        { value: `Best score: ${Math.max(best, state.score)}`, color: PALETTE.muted },
      ];
      drawPanel('STOP THE PRESSES!', lines, 'Press SPACE or click to play again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
