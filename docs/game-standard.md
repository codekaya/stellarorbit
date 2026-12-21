# Game depth standard (Yusuf, 2026-12-21)

Why: Yusuf played the live Chapter 1. Two Keys (`donen-yol`) is very good. The other games were "too simple, not understandable while playing, the template does not explain itself, it taught nothing and ended at once, I could not spend time in it". Every game, reworked or new, must meet this standard. Two Keys is the bar for feel; this standard is the bar for depth.

## Rules
1. **Teach inside play.** Level 1 is a guided level: the game points at the real objects on screen (highlight + one short caption next to the object) and says what to do and why; the player cannot fail it. The existing How to play panel stays, but it is never the only explanation.
2. **One new idea per level.** Each level adds exactly one new Stellar idea (a rule, a constraint, a real 2026 fact) and introduces it in the scene at the moment it matters: a caption anchored to the object, one line, at most 90 characters, gone on the next action. Not a modal. Ideas come only from `docs/content/stellar-2026.md` and `docs/content/stellar-2026-timeline.md` (secondary facts say "reportedly").
3. **Every mistake explains why.** On a fail the scene shows, in one line, what happened and which Stellar rule caused it (e.g. "Balance 2.4 is under your 2.5 minimum: each trustline locks 0.5 XLM."), then the player retries that level. Lives work as today (3 lives; losing all restarts at level 1, nothing else lost).
4. **Length and curve.** 5 to 6 levels, 3 to 5 minutes for a first-time player. Difficulty rises by new rules and constraints, not only by speed. The last level is a mastery level that combines all ideas.
5. **What you learned.** After each level a compact strip: one sentence on the idea, plus the real 2026 hook where one exists. At most 3 s or a Continue button (Enter/Space); never a full-screen interruption.
6. **Visible state.** Every number that matters (balance, reserve, minimum, quorum count, fee, price, budget, timer) has a labelled meter on screen that animates when it changes.
7. **Same look.** Captions and the learned strip reuse the existing cream panel styling from `src/lessons/minigames/coach.ts` / `coach.css` and the frame from `frame.ts` (Fraunces + Nunito, chapter palette). No new visual language, no pixel art, no dark or neon UI.
8. **Kept rules.** Adult level, never childish; 390 px and 1440 px first-class; touch and keyboard for everything; `prefers-reduced-motion` respected; no layout jumps; 2D Canvas/SVG/DOM only (one WebGL context, the world's); English game text, no em dash; illustrative numbers labelled "example numbers"; `ctx.win()` test hook only on mock + `?test=1`.
9. **Teaching list.** At the top of each game module, a comment lists the 3 to 6 ideas the game teaches, one per level. A player who never heard of Stellar must be able to say these back after playing.
10. **Tests.** Unit tests for each level's win and fail logic and that every fail kind has its explanation text; Playwright e2e plays the lesson on `?chain=mock&test=1` (win hook) and at least level 1 through real input; e2e also runs once against `npm run build` + `vite preview` (production CSS order has broken things before).

`Minigame.rounds` in `src/game/types.ts` is now `number` (the level count); set it to the real level count in the lesson content and validate it in the module.
