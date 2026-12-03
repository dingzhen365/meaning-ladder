# Meaning Ladder — build report

**BLOCKED on browser execution and the four required real screenshots.** The game implementation, authored content, packaging entrypoint and verification/capture tools are complete. This is not ready to submit until browser verification and capture succeed outside the restricted Codex sandbox.

Meaning Ladder climbs through synonyms rather than letter changes. The opening route is BRIGHT → CLEVER → CRAFTY → CUNNING → SLY → SNEAKY: shared senses let a ladder travel into a different meaning. The game includes an original hand-authored graph of 213 words and 214 undirected synonym links, 16 puzzles, BFS par calculation, deterministic seeded order, daily and free play, keyboard/form input, clickable chips and canvas nodes, a visible ladder, unknown word nodes, target clues, three hints with star costs, synthesized oscillator sounds, rules, scoring, a real win state and Next puzzle.

The visual implementation uses system fonts, CSS and canvas only. No images, audio files, external fonts, libraries or game code were imported. The mandatory house dossier library and MIT LICENSE match the starter byte for byte. All game and tooling code was written fresh in this session. No git repository was created, no commit/push/submission was made, and no kit bundle/check command was run. The pre-existing protected dot directories were untouched.

Run from `/data/home/makefun/wordgame`:

```sh
node scripts/serve.mjs
# Open http://127.0.0.1:8080 in desktop Chrome.
```

Type a word and press Enter, or click a chip or neighbouring web node. H hints and R restarts outside the word box; Escape leaves the box. Buttons also support Tab and Enter. The title explains the synonym twist and basic rules; How to play opens the complete rules during play. `?seed=1` repeats the opening puzzle and sequence.

Verification performed in this session:

| Check | Result |
| --- | --- |
| Rules suite | **PASS — 7 tests**, using `node --test --experimental-test-isolation=none tests/rules.test.mjs` (also passes with `node tests/rules.test.mjs`). Default child-process test isolation failed in this sandbox; the full in-process suite passes. |
| All puzzle routes | **PASS** — all 16 have BFS shortest paths of 3–6 steps, and all 16 complete through the actual `submit` rule function with three stars on the shortest route. |
| Invalid guesses | **PASS at rule level** — unknown, unrelated and repeated words produce readable distinct rejection reasons. |
| Hints and stars | **PASS at rule level** — three-hint cap, hint star costs, three-star par finish, two-star par+1 finish and one-star longer finish. |
| Seed order | **PASS** — same seed repeats; different seeds shuffle; each cycle includes every authored puzzle once. |
| Word web detours | **PASS** — discovered detour words and the current word’s possible next steps stay in the map. |
| JavaScript syntax | **PASS** — all game and tool modules parse under Node 22; main.ts parses. |
| External references | **PASS static inspection** — HTML references resolve inside game/ or the data favicon. `rg -n 'fetch|https?:|//cdn|XMLHttpRequest|WebSocket|@import|url\(' game` found no matches. All module imports are local. |
| Plain files | **PASS** — no game symlinks, packages, build output or node_modules. |
| game/ caps | **PASS** — 9 entries (8 files and the src directory), 38,473 bytes, versus 993 / 50,331,648 caps. |
| index.html cap | **PASS** — 3,182 bytes versus 1,048,576. |
| Real browser playthrough | **BLOCKED / unverified** — no browser playthrough was possible. Unit playthroughs do not substitute for this. |
| Browser console errors | **UNVERIFIED** — do not assume zero until scripts/verify.mjs passes. |
| Browser external requests | **UNVERIFIED** — static code is clean; the real-browser request monitor could not run. |
| Restart / next / UI controls | Implemented, but **browser verification blocked**. |
| Four screenshot sizes | **BLOCKED** — all four files are missing; screenshots/ is intentionally empty. No fabricated or placeholder screenshots were created. |
| Dossier byte determinism / JSON parsing | **BLOCKED** — main.ts was run with MAKEFUN_OUTPUT_DIR=/tmp/meaning-build-a and /tmp/meaning-build-b. Both correctly refused to produce a dossier because screenshots/ holds no image. There are no dossier bytes or SHA-256 values to compare. |

Authored puzzle shortest paths:

| Tier | Start → target | Par |
| --- | --- | ---: |
| Medium | bright → sneaky | 5 |
| Easy | calm → kind | 5 |
| Easy | fast → healthy | 4 |
| Easy | light → tiny | 4 |
| Medium | right → earnest | 5 |
| Easy | open → easy | 4 |
| Medium | rich → sensible | 4 |
| Medium | large → superb | 4 |
| Easy | chilly → remote | 3 |
| Hard | happy → keen | 6 |
| Hard | new → imaginative | 6 |
| Hard | bold → scarce | 6 |
| Hard | soft → fragile | 6 |
| Medium | minute → done | 5 |
| Hard | clever → furious | 5 |
| Hard | common → secure | 6 |

Environment failures, with bounded attempts:

- `node scripts/verify.mjs` stops before loading a browser because the local static server cannot listen: `Error: listen EPERM: operation not permitted 127.0.0.1`.
- A direct `/usr/bin/chromium --headless --no-sandbox --disable-gpu --disable-dev-shm-usage --screenshot=/tmp/meaning-probe.png --window-size=1280,720 about:blank` probe exited because it could not create its default profile. A second probe with `--user-data-dir=/tmp/meaning-probe` exited 133 with `crashpad ... setsockopt: Operation not permitted (1)`.
- These attempts were stopped promptly. No sandbox escape, permission escalation, alternate-machine execution, or repeated retry loop was attempted.

The missing files are `screenshots/1-start.jpg`, `screenshots/2-play.jpg`, `screenshots/3-near.jpg`, and `screenshots/4-finish.jpg`. They must be actual 1280×720 browser renders, each at most 262,144 bytes.

Operator commands to run outside this restricted sandbox, on a machine with Node 22.18+, `/usr/bin/chromium`, and ffmpeg:

```sh
cd /data/home/makefun/wordgame
node --test --experimental-test-isolation=none tests/rules.test.mjs
node scripts/verify.mjs
node scripts/audit.mjs
MAKEFUN_OUTPUT_DIR=/tmp/meaning-ladder-output node main.ts
```

`verify.mjs` starts its own static server and drives a real Chromium page through the visible word input and Enter events. It checks the three invalid-word reasons, hints, clue, a completed puzzle, stars, next puzzle, mouse chips, H/R, restart, reopened rules, scene state, viewport fit, console exceptions/errors and external requests. On success it captures all four scenes. `capture.mjs` can also be run alone with `node scripts/capture.mjs`; it uses headless Chromium’s `--screenshot` at 1280×720, then ffmpeg only to encode the unchanged PNG frame as JPEG. It validates JPEG signatures, dimensions and byte caps.

`audit.mjs` checks the game and screenshot caps, runs main.ts in two independent temporary output directories, parses both dossiers, compares every dossier byte, and prints the matching SHA-256. It deliberately fails while real screenshots are absent. After capturing, visually inspect all four JPEGs for legibility before treating this report’s remaining checks as complete.

The screenshot scenes use `?shot=start|play|near|finish&seed=1`. Start shows the title and rules over a fresh puzzle; play submits two real BFS moves; near submits four; finish submits all five. The autopilot goes through the same form submit handler as typed play. `shots.json` lists the exact queries. The README retains the three make.fun badge lines, including {owner}/{repo} placeholders for the submitter.

Files written in this session (bytes):

| File | Bytes |
| --- | ---: |
| `LICENSE` | 1,095 |
| `README.md` | 1,881 |
| `REPORT.md` | 8,601 |
| `game/index.html` | 3,182 |
| `game/src/app.js` | 9,179 |
| `game/src/audio.js` | 828 |
| `game/src/rules.js` | 2,111 |
| `game/src/shots.js` | 544 |
| `game/src/web.js` | 4,781 |
| `game/src/words.js` | 8,015 |
| `game/style.css` | 9,833 |
| `main.ts` | 1,208 |
| `scripts/audit.mjs` | 2,378 |
| `scripts/browser.mjs` | 2,703 |
| `scripts/capture.mjs` | 2,726 |
| `scripts/serve.mjs` | 1,122 |
| `scripts/verify.mjs` | 4,548 |
| `shots.json` | 221 |
| `tests/rules.test.mjs` | 3,490 |
| `vendor/makefun-game.ts` | 56,282 |

**BLOCKED:** real browser validation, all four real screenshots, and final dossier parsing/determinism still need the operator commands above. The game and recovery tooling are implemented; no missing artifact is represented as complete.

## Operator addendum — outside-sandbox verification (2026-12-03 ~14:44 CST, by the monitoring agent, not the build session)

The BLOCKED items above are now resolved. No game file was changed; one
line of the session's own test tooling was fixed (see below).

- Rules suite: PASS 7/7 outside the sandbox too (`node --test --experimental-test-isolation=none tests/rules.test.mjs`).
- `node scripts/verify.mjs`: FULL PASS after a one-line harness fix — the
  CDP `enter()` helper dispatched Enter keyDown without `text`, so Chrome
  generated no keypress and the form never submitted. Fix applied to
  `scripts/verify.mjs` only (Enter keyDown now carries `text:r`): keyboard
  form playthrough with all three rejection reasons, hint cost, clue and a
  two-star win PASS; next puzzle, mouse chip, keyboard H/R, restart and
  reopened rules PASS; all four deterministic screenshot scenes use real form
  submissions and fit the viewport PASS; all 16 puzzles solvable in 3-6 moves,
  zero console errors, zero external requests (40 local loads) PASS.
- Screenshots captured (real Chromium renders, 1280x720 JPEG, each under
  262,144 bytes): 1-start.jpg 101,575; 2-play.jpg 84,884; 3-near.jpg 86,879;
  4-finish.jpg 90,320. Cover and finish frames were visually inspected
  (downscaled copies kept by the operator): title + How to Play panel +
  word web + chips + controls all legible; finish shows 3 stars, 360 points,
  the full bright->sneaky path on the web. 2-play and 3-near were verified by
  state assertions + pixel stats only, not eyeballed.
- `node scripts/audit.mjs`: PASS. Dossier determinism PASS, SHA-256
  35520c85f5f09d6cef47b6b18601516ceb6a0517756444df14f4d8526cf3626b (two
  independent runs agree; a direct `MAKEFUN_OUTPUT_DIR=/tmp/meaning-ladder-output
  node main.ts` run produces the same hash; dossier.json 525,307 bytes).
- main.ts is rewritten (sha256 70625c3c...), not byte-identical to the kit
  starter (a49a31dd...). vendor/makefun-game.ts is byte-identical to the
  starter (dc671875...). LICENSE is byte-identical MIT (babfa6d8...).
  README keeps the three badge lines with {owner}/{repo} placeholders.
- Build session tokens: 109,119.
- Note: the InstaBox API returned two transient HTTP 502s around 14:47 CST,
  then recovered; no work was lost.
- Status: DONE — ready for the submit chain (git repo + commit + push,
  bundle, check, submit). Nothing was committed, pushed, bundled, checked
  or submitted by the build session or by this verification.
