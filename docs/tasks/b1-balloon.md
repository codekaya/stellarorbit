# b1: Wick's balloon (playable prototype, first 2 levels)

UI: evet

## Amaç
A new, original game for the lesson Fuel & Reserve (`c1-lumens`). Yusuf (2026-12-22) on the live one: "not interactive, not fun". On this one: "make it fun and proper, like the first game; let one game teach two or three things; not hard". Two earlier reworks and a drawing were rejected because they explained a rule on a panel instead of giving the player something to do. Fun comes first: the player's hand is on the balloon, the world answers at once, and the reward is seen, not read.

## Kapsam
### The game
Side view. Wick stands in the basket of a balloon that drifts to the right by itself across the pastel cloud world. One control: hold (pointer anywhere on the stage, or Space / Arrow Up) and the flame burns and the balloon rises; let go and it sinks gently. Fly through the level and land at the gate. Soft, forgiving, slightly floaty physics: easing on both rise and fall, balloon tilts, basket swings with a small lag, flame and scarf react, clouds part when touched.
- The balloon's fuel tank hangs in the scene on the basket and is the only gauge: gold = XLM you can burn, bottom part with a padlock = locked reserve. No numbers panel, no 5-decimal numbers. The flame dies when the gold reaches the locked part; the tank flashes there.
- Glowing lumens in the air add a little fuel. They draw a curve that shows the good flight line, so following them teaches the control.
- Touching a cloud bank, spire or floating rock only bumps the balloon softly and costs a little fuel. No instant death.
- Crates float in the air on small parachutes; flying into one hooks it under the basket. Each crate visibly raises the padlocked part of the tank by one notch (0.5 XLM). Tap a hooked crate to drop that crate, or press D to drop an unneeded crate first. The hit area never triggers lift. Near the lock with cargo, hint "Tap a crate to drop it". On release, it falls into the clouds and the lock moves down again.

### What it teaches (three things, no more)
1. An account must always keep 1 XLM: the padlocked bottom of the tank.
2. Each trustline (crate with an asset name) locks 0.5 XLM more, and removing it frees that 0.5 XLM.
3. Actions pay a small fee in XLM: burning fuel. The real minimum fee is 0.00001 XLM; the game enlarges it so it can be seen. Say this once, plainly, on the end strip of level 1 ("Fees enlarged for play. Real minimum: 0.00001 XLM per operation.").

### Levels
1. **First flight** (about 40 s, guided, cannot be lost). It starts moving at once with a "Hold to rise" hint next to the balloon that goes away after the first real hold. Lumen curves, two easy cloud gaps, one low-fuel moment where the flame stops at the lock and a caption at the tank says "1 XLM always stays locked." Then lumens give fuel back. Land at the gate; Wick hops out and the lamp at the gate lights.
2. **Pack light** (about 60 s). The gate asks for one crate: USDC (a picture above the gate and at the start). Three crates hang on the way: one USDC and two that are not needed, placed so that a careless line picks them up and a careful line passes. With one crate the flight is comfortable, with two it is tight, with three the flame soon stops until one is dropped. The first hooked crate shows "Each trustline locks 0.5 XLM."; the first drop shows "Lock released." Approaching without USDC returns the balloon to the last lantern, where a second USDC crate drifts by.
Running out of usable fuel is not a sudden end: the balloon sinks into the soft clouds, one line says why, and it lifts off again from the last lantern checkpoint in under 2 seconds. A first-time player should finish both levels on the first or second try.

### Text
At most one caption on screen, at most 8 words, beside the object it is about, gone after the next action or 3 seconds. No How to play panel before this game. After each level one short strip: one sentence on what was learned + Continue. English, no em dash, adult tone, not childish.

### Look
Same world as the rest of the game: light, warm, Monument Valley 2 mood, flat-shaded geometric pastel shapes, colours and fonts from `src/theme.css` and the existing games, Wick as he is now (cone body, sphere head, hat, scarf, no face). Three depth layers moving at different speeds, soft clouds, a few birds. Original art only; no shape, level or character copied from an existing game. Not dark, not neon, not pixel art.

### Code
- Branch `b1-balloon`. New files `src/lessons/minigames/balloon.ts` (pure rules + physics with a fixed time step, no DOM), `balloon-game.ts` (mount), `balloon-art.ts`, `balloon.css`, `balloon.test.ts`, `tests/e2e/balloon.spec.ts`.
- In this branch point `'rezerv-butce'` in `src/lessons/minigames/index.ts` to `balloon-game`, set `rounds: 2` and a fitting `goodScore` and prompt for `c1-lumens`, and change the one dialogue line about the lantern to match the tank. Leave the old Fuel & Reserve files in place: if Yusuf says no, the live game stays.
- 2D Canvas or SVG only (one WebGL context, the world's); 60 fps on a phone; no layout jumps; 390x844 and 1440x900 both first class; touch, mouse and keyboard; `prefers-reduced-motion`: no parallax or swinging, slower flight. Pause when the tab is hidden. Pointer capture so that a hold never sticks; no text selection or context menu on long press.
- `frame.ts` for the header and `ctx.onWinHook` as in the other games; the big bottom panel is not needed, give that space to the stage.
- `vite.config.ts`: `server.allowedHosts from comma-separated process.env.VITE_ALLOWED_HOSTS`.
- Do not touch `src/chain/**`, `src/world/**`, `src/game/**`, other games, docs other than this file. Update the existing c1-lumens panel expectations in tests/e2e/review-fixes.spec.ts for immediate play.

## Kabul
- Play it yourself with real input in a browser at both sizes and tune until it is pleasant: record what you changed after playing.
- Unit tests, few and useful: a simple autopilot that holds when below the lumen line finishes both levels; never holding or always holding in level 1 still cannot lose; crate locks and releases 0.5 XLM; level 2 is finishable from every checkpoint with 3 crates once crates are dropped.
- One e2e: level 1 through real pointer holds at 390 and 1440, no console errors.
- `npm run typecheck`, `npm test`, `npm run build`. Not now: chapter-wide e2e, production preview, vekil. Those run before merging, after Yusuf has played.
- Screenshots at 390 and 1440: level 1 in flight, level 2 with two crates, landing. To `/tmp/stellarorbit-shots/b1/`.

## Çıktı
Commit + push the branch, dev server left running with VITE_ALLOWED_HOSTS set in its environment, `npx vite --port 5183 --strictPort --host 127.0.0.1`. Then `hc send t8g "b1: hazır - <what you tuned after playing, one line>"` and STOP. Orchestrator messages via hc come first.

## Durum
2026-12-22. Two playable levels on b1-balloon. Awaiting Yusuf’s playthrough before review and merge.
- First flight and Pack light completed in Chromium at 390×844 with touch and 1440×900 with mouse. Tapped EURC on mobile and pressed D on desktop. Both released EURC and delivered USDC.
- Tuning after play. Slowed the initial descent while reading the cue, turned the cloud banks away from the flight line, softened the lantern return, widened the crate targets and removed the mobile tap flash. The gate moves toward center on wide screens.
- Each unique lumen earns 10 points. Arriving with just USDC adds 200. The third-star threshold is 700. Pickups after a checkpoint retry never score twice.
- Typecheck, build, 128 unit tests and both first-flight Playwright runs passed. The two updated regression cases passed at both sizes. The opt-in live testnet test was skipped. Existing chapter and regression checks now expect immediate play for c1-lumens. Full chapter, production preview and design review remain for integration.
- Preview on 5183 in tmux stellarorbit-b1-preview. Open /stellarorbit/?lesson=c1-lumens&chain=mock. Six screenshots in /tmp/stellarorbit-shots/b1/.

## Sorular
None.
