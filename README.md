# Headline Heist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/banglento/headline-heist/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/banglento/headline-heist/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game about stealing from the newspaper. Each round opens on a front page:
a headline in big type, and underneath it, every letter of that headline laid out
as cut-out tiles. Those tiles are all you get. Type a word, and you can only spend
letters the headline actually contains — press K when the bank holds no K and the
tile just rattles. Hit Enter and a real word scores, but its letters are gone for
the rest of that headline. Three scored words and the presses roll a new headline
in. You have 150 seconds.

That shrinking bank is the whole game. The first word off a fresh headline is easy.
The third one is where you start eyeing what's left, counting E's, and doing sums
you would not have bothered with a minute earlier.

## How to play

- **Type** letters to build a word from the headline's letter bank.
- **Enter** scores the word. It needs 3+ letters and a place in the game's
  built-in dictionary (about 2,100 common words — no network lookup, ever).
- **Backspace** takes a letter back. **Delete** clears the word.
- **P** pauses. **Space** or a click starts and restarts.

Scoring: 10 points per letter, a growing bonus from five letters up, and a combo
multiplier that climbs x2, x3, x4, x5 for consecutive scored words. A rejected
word drops the combo back to x1. Words containing J, Q, X or Z hand back 2 seconds
each — rare letters are scarce in headlines, which is rather the point.

A headline also retires early if its bank drops under 7 letters, so a headline
never strands you with nothing playable. Your best score is kept in the browser.

## Running it

The game is plain static files in `game/` — no build step, no dependencies, no
network requests. Serve the folder and open it in a desktop browser:

```
node serve.ts          # http://localhost:8080
```

`main.ts` is the make.fun hand-in program: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored library in
`vendor/makefun-game.ts`.

## Layout

- `game/src/words.js` — the headlines and the embedded dictionary.
- `game/src/world.js` — the rules: letter bank, typing, scoring, combo, clock.
- `game/src/render.js` — the broadsheet: masthead, headline, ransom tiles, stamps.
- `game/src/input.js` — keyboard queue (letters, Backspace, Enter, pause).
- `game/src/main.js` — boot, the fixed-step loop, screens.
- `game/src/shots.js` — the staged scenes behind the screenshots in `screenshots/`.
