# T2 — Game client and UX

Branch: `t2-game` (from `main`). Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit.md`. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-design.md`.

## Amaç
The whole game client and UX, built against `MockChain` (`src/chain/mock.ts`). Chain is chosen with `?chain=mock|testnet`; default `mock` until T1 lands (T3 switches the default to `testnet`). This is the quality-critical task: it must feel like a real, polished, juicy indie pixel game — not a form wizard with a skin.

## Kapsam
### Dokunulacak
`src/game/**`, `src/ui/**`, `src/audio/**`, `src/main.ts`, `src/content/basics.ts`, `src/content/year2026.ts` (placeholder only), `index.html`, styles, `public/characters/`, `public/` art and fonts, `tests/e2e/` (Playwright), `package.json` (devDeps/scripts for Playwright).

`public/characters/`: copy ONLY these ids from `dojoduelcharacters/`: 2, 3, 4, 5, 6, 8, 22, 39, 42, 43, 47, 48, 52, 53, 54, 55, 56, 57, 58, 59, 60, 63, 64, 65, 66, 68. Nothing else.

### Dokunulmayacak
`src/chain/**` (consume the interface only; you may use `MockChain.failNext()` in tests), `contracts/**`, `scripts/**`.

## Content
- **Title**: animated starfield, a planet orbiting, "Play" + "Continue" (if progress exists).
- **Avatar pick**: astronaut 54 default; other allowed characters locked, unlocked by stars.
- **Orbit map**: planets orbiting a star. Chapter 1 = five planets in order, then DOJO; Chapter 2 "2026 on Stellar" unlocks after Chapter 1.
- **Planet scene**: NPC pixel character + typewriter speech bubbles (short, funny, plain-language, max ~2 lines per bubble) → a 20–40 s canvas mini-game while the real tx runs in parallel and is revealed as part of the fiction → "What just happened on Stellar" card (1–2 sentences + real explorer link) → 1-question quiz → 1–3 stars (speed + quiz).
- **BIRTH** (baby 68): tap to hatch the account egg → `ensureAccount`.
- **FUEL** (Santa 60): catch falling XLM stars → `fundWithFriendbot`.
- **TRUST** (knight 52): pick the real USDC shield among 4 look-alikes; inspect shows issuer + home domain → `addTrustline`. Wrong pick = funny fail + lesson ("asset = code + issuer"), retry.
- **BRIDGE** (builder 5): drag/tap planks between currency islands (`chain.islands()`, starting from XLM) to build a route to USDC; quotes from `quotePaths` shown as plank strength; avatar walks across → `pathPay`.
- **GIFT** (wizard 57): make a gift link (`createGift`), copy/share UI. Opening a `#gift=` link shows a welcome scene and `claimGift` (handle `gift_claimed` / `gift_invalid` kindly).
- **DOJO** (karate master 58): per-planet leaderboard via `topScores`, submit best times via `submitScore`, share card as PNG via canvas.
- **Chapter 2**: reads `src/content/year2026.ts` (array of `Milestone` from `src/content/types.ts`). Ship 3 placeholder milestones clearly marked `TODO` (real content lands in T3). Each = mini planet: story card + quiz + star.

## Requirements
- Progress (stars, unlocks, best times, current planet, avatar) in localStorage; refresh resumes.
- Chain errors (`ChainError.kind`) shown in-fiction with retry; never lose progress. Mini-game keeps animating while a tx is pending (even >10 s).
- Sound: WebAudio synthesized blips (no audio files); mute toggle persisted.
- Mobile-first 390 px and desktop 1440 px; keyboard + touch; respects `prefers-reduced-motion`.
- Pixel font: self-host an open-license pixel font (e.g. Press Start 2P, OFL) under `public/fonts` with its license file.
- Characters rendered with `image-rendering: pixelated` at integer scale.
- All asset URLs through `import.meta.env.BASE_URL` (base `/stellarorbit/`).
- English UI.

## Kabul
- `npm run typecheck && npm test && npm run build` pass.
- vitest for progress / stars / unlock logic.
- Playwright e2e (mock chain) completes all five planets + DOJO at 390 and 1440 px with no console errors; screenshots saved to `/tmp/stellarorbit-shots/`.
- Visual self-check: look at the screenshots yourself and fix anything ugly before reporting.

## Çıktı
Branch `t2-game` pushed. Update `## Durum` with screenshots path and known gaps. Report with the `hc send` line given in your prompt.

## Durum
devam ediyor — oynanabilir tam akış + yeni pastel stil push'lu; ekran görüntüleri /tmp/stellarorbit-shots/; açık: masaüstü oran düzeltmeleri, cila, vekil review.

## Sorular
-
