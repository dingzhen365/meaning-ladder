# Meaning Ladder

Climb between words through shared meanings. Every step is a synonym of the last; words with more than one sense let a ladder wander into a surprising new world. A hand-authored web of 213 words supports 16 puzzles across three difficulty tiers.

Serve `game/` and open `index.html` in desktop Chrome. Nothing is installed or built, and the game makes no external requests.

```sh
node scripts/serve.mjs
# Open http://127.0.0.1:8080
```

Type a word and press Enter, or click a synonym chip or word-web node. Outside the word box, H reveals a hint and R restarts; Escape leaves the word box. Clue gives the target definition. Match par for three stars; hints cost stars. Daily play uses a date seed; free play shuffles the same authored collection. Add `?seed=1` to replay a fixed order.

```sh
node tests/rules.test.mjs
node scripts/verify.mjs   # real browser gameplay checks, then all four captures
node scripts/capture.mjs # captures only; requires Chromium and ffmpeg
node scripts/audit.mjs   # caps, JPEG sizes, and two-run dossier determinism
MAKEFUN_OUTPUT_DIR=/tmp/meaning-output node main.ts
```

See REPORT.md for the verified results and any environment limitations. The submitter should fill the badge placeholders before submission.

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dingzhen365/meaning-ladder/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dingzhen365/meaning-ladder/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

---

<sub>Entered on [make.fun](https://make.fun/?ref=w4gc11dg&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
