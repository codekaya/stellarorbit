# W1: 3D world (world3d)

Branch: `w1-world3d` (own worktree, from `main` after W0). Who: Codex (`impl-codex`). Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` (sections "Visual spec", "Screens", "Shared contract"). Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`.

## Amaç
Build the three.js world in Monument Valley 2 style with real 3D depth, behind the `World` interface, so the game (W2) can drive it. This task decides whether the game looks right: Yusuf rejected the previous 2D pastel attempt because it did not resemble his references. Before writing code, look at the reference images in `/home/kaya/projects/brain/references/design/2026-12-20-stellarorbit/` (`05-monument-valley-2.jpg` is the primary reference; `02-unpacking.jpg`, `07-islanders.jpg` secondary; read its `README.md`) and match that feeling: peach pastel sky, soft floating geometric islands, flat-shaded faces with clear light/mid/dark sides, airy space, tiny calm figures. Read brain `profile/design-taste.md` `## Çıta`.

Interface to implement (in `src/world/api.ts`, already on `main`, do not edit):
```ts
export type PickTarget =
  | { kind: 'chapter'; id: ChapterId }
  | { kind: 'lesson'; id: LessonId }
  | { kind: 'timeline' }
  | { kind: 'month'; month: number }
  | { kind: 'final' };

export interface World {
  mount(el: HTMLElement): void;
  showTitle(): Promise<void>;
  showGalaxy(progress: Progress): Promise<void>;
  showChapter(id: ChapterId, progress: Progress): Promise<void>;
  focusLesson(id: LessonId): Promise<void>;
  showTimeline(progress: Progress): Promise<void>;
  showGift(): Promise<void>;
  celebrate(kind: 'star' | 'chapter'): void;
  setMotion(mode: Progress['motion']): void;
  setPaused(paused: boolean): void;
  onPick(cb: (target: PickTarget) => void): void;
}
```
Plus `src/world/index.ts`: `export function createWorld(): Promise<World>` (dynamic-imports three.js; returns the DOM fallback world when WebGL is unavailable). Semantics from the spec: promises resolve when the camera move ends (≤ 1.2 s, instant under reduced motion), never reject, a new call interrupts the old move. Lesson/chapter states come from `lessonState` / `chapterState` in `src/game/chapters.ts`; palettes, titles, NPC looks and seeds from `CHAPTERS`, `LESSON_META`, `HOME_PALETTE`, `FINAL_PALETTE`. Timeline pedestal glow: month = `Number(id.slice(0, 2))` for ids in `progress.events`.

Required behaviour (from the agy plan review, `docs/reviews/plan-v2-agy.md`):
- **`focusLesson(id)` standalone:** it must build the lesson's chapter scene and palette by itself when called without a prior `showChapter`/`showGalaxy` (direct `#/lesson/<id>` or a reload).
- **Keyboard:** every map label (Galaxy chapters + festival, Chapter islands, Timeline months) is a focusable `<button>`; Enter/Space calls the `onPick` callback. Tab order follows the map order.
- **`showGift()`:** the wanderer on the hero island (home palette) receives a parcel; resolves when the move ends.
- **`setMotion(mode)`:** applies at once; `'system'` follows `prefers-reduced-motion`; `'reduce'` = cuts/cross-fades and no bobbing.
- **`setPaused(paused)`:** `true` stops the render loop and keeps the last frame (the game calls it while a mini-game, Settings or Dojo overlay is open); `false` resumes.
- **Frustum fit:** the orthographic frustum fits the visible islands' 3D bounding box in both directions (`zoom = Math.min(viewW / boxW, viewH / boxH)` with a margin), so 390×844 portrait and 1440×900 both show every island; chapter islands may use a vertical S-curve on portrait.
- **Mobile labels:** at 390 px the Chapter map shows the full title label only on the current and the selected/focused island; the others get a small number + stars badge. No label overlaps anywhere.
- **Labels:** positioned with `transform: translate3d(...)` only (never `left`/`top`), from each island's fixed centre without the bob offset.
- **Look:** no blob shadow under floating islands (only under characters/NPCs/objects standing on an island). Use each palette's `roof` colour for roofs, door recesses and finials and its `stripes` as horizontal layer bands on the island body. Merged island geometry uses one material with `vertexColors: true` (or the 3-tone face-normal shader reading vertex colours).
- **One WebGL context:** the world's renderer is the only one in the page.

## Kapsam
### Dokunulacak
`src/world/**` (scene, island kit, character, camera director, layouts, DOM labels, `fallback.ts`, `demo.ts` harness replacing the W0 stub, `index.ts`), `public/world/**` (if any static asset is needed), `tests/world/**` (Playwright screenshots, perf check), `src/world/**/*.test.ts`.

### Dokunulmayacak
`src/chain/**`, `src/game/**`, `src/lessons/**`, `src/main.ts`, `index.html`, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css`, `src/world/api.ts`. If you need a dependency or a contract change, ask the orchestrator (`hc send t8g`) and wait.

## Kabul
- `npm run typecheck && npm test && npm run build` pass; `npx playwright test tests/world` passes.
- `?world=demo` shows every screen without lessons (buttons to switch: title, galaxy, each chapter with a sample progress, focus on each lesson, timeline, gift, celebrate, motion, pause), with a sample `Progress` where some lessons are done, one current, the rest locked.
- Clean mode: `?world=demo&screen=<title|galaxy|chapter-ch1..ch4|lesson-<LessonId>|timeline|gift>&chrome=0` opens that screen directly with the dev button bar hidden. All screenshots and the vekil review use this mode.
- Screenshots at 390 and 1440 saved to `/tmp/stellarorbit-shots/w1/` as `<mobile|desktop>-<title|galaxy|chapter-ch1|chapter-ch3|lesson-c1-keys|lesson-final|timeline|gift>.png`.
- Playwright checks: `focusLesson` on a fresh page (no prior `showChapter`) shows the right island and palette; Tab + Enter on a map label fires `onPick`; no two visible labels overlap at 390 px; `setPaused(true)` stops frames (render count stays constant).
- Budget: `renderer.info.render.calls ≤ 120` and `triangles ≤ 80000` on every screen (asserted in the Playwright test via a dev-only `window.__soWorldInfo()`); fps logged to the console on a 4× CPU-throttled run (reported, not gated: the VPS has no GPU).
- Reduced motion: moves become cut/cross-fade, bobbing stops. Context loss (`WEBGL_lose_context`) switches to the fallback and stays usable.
- Self-check: open your screenshots next to `05-monument-valley-2.jpg` and fix anything that looks generic, flat, crowded, dark or unlike the reference before reporting.

## Kontrol noktaları (STOP-AND-WAIT)
At each checkpoint: run that checkpoint's gate line, commit, push, `hc send t8g 'w1: checkpoint N hazır'` (add the screenshot paths), then STOP. Continue only after an explicit approval or feedback message from the orchestrator. Never start the next checkpoint on your own.
1. **Title only:** one hero island in Monument Valley style with real 3D depth (orthographic isometric camera, flat 3-tone pastel shading, fog, parallax clouds, bobbing, the wanderer, `roof` contrast and layer stripes), slow camera orbit, skeleton → canvas without a jump. Screenshots `*-title.png`.
   Gate: `npm run typecheck && npm run build` + `src/world` unit tests + title screenshots (clean mode). Not the full `Kabul`.
2. **Galaxy + Chapter map:** four archipelagos, festival island, timeline ring position, lesson islands linked by stairs/bridges, done/current/locked looks, frustum fit, DOM labels as keyboard buttons (mobile: title only on current/selected), picking. Screenshots `*-galaxy.png`, `*-chapter-*.png`.
   Gate: typecheck + build + unit tests + galaxy/chapter screenshots + the label-overlap and keyboard-pick Playwright checks. Not the full `Kabul`.
3. **Lesson zoom + Timeline:** standalone `focusLesson` with NPCs (colour, hat, accessory from `LESSON_META`), wanderer walk, Timeline ring with 12 pedestals, `showGift`, `celebrate`, `setMotion`, `setPaused`, fallback, perf test. Remaining screenshots.
   Gate: the full `Kabul` above.

## Çıktı
Branch `w1-world3d` pushed. Update `## Durum` with screenshot paths, budget numbers per screen and known gaps. Report with `hc send t8g 'w1: …'`.

## Durum
- CP1 approved by Yusuf.
- CP2 ready (Claude took over from Codex after its limit; built on WIP commit 425b164). Galaxy (4 archipelagos + Meridian Lisbon festival + timeline ring) and Chapter maps (stair-linked islands, desktop zigzag, portrait S-curve), done/current/locked looks (locked islands hazed 60% toward fog), frustum fit, DOM labels as keyboard buttons (mobile chapter: full title only on current/focused, others number+stars badge), canvas picking. Chapter labels show stars as n/max, hidden when locked.
- Gate: typecheck, build, 44 unit tests, 14 Playwright checks in tests/world/maps.spec.ts (label overlap, Tab+Enter pick, touch pick, budget) passed, run against the 127.0.0.1:5180 preview.
- Budget (calls/triangles): title 27/7,138; galaxy 34/10,972; chapter-ch1 28/11,644 (mobile) 28/10,636 (desktop); ch2 27/9,892; ch3 27/10,420; ch4 27/9,728.
- Screenshots: /tmp/stellarorbit-shots/w1/{mobile,desktop}-{title,galaxy,chapter-ch1..ch4}.png
- Vekil round 1 on chapter-ch1: fits:true, score 8, review 20261220-2029-stellarorbit-w1-r1.
- CP2 known gaps fixed: desktop labels of upper islands 02/06 now sit above the towers; the desktop chapter map is centred in the band below the header; chapter islands got bolder per-chapter accent colours, dark roofs on every tower, extra stripe bands and a floor inlay.
- Note: index.html/theme.css boot-title renamed to "Stellar Atlas" in 425b164 (orchestrator-approved rename).
- agy review (`/home/kaya/projects/stellarorbit/docs/reviews/w1-agy.md`) fixed: Ö1 title sky CSS moved into `src/world/maps.css` (loaded by the renderer, not only the demo); Ö2 resize while paused is deferred so the last frame stays, a move interrupted by pause is finished and drawn once; Ö3 label size reads/class writes only on resize, focus and `document.fonts.ready`, cached during moves; Ö4 landscape phone (844×390) layouts for galaxy, chapter and timeline, no overlaps; small note 2 empty-container guards; small note 3 `createWorld()` now returns the full `World`. Small note 1 (frozen `src/theme.css` `.boot-title` change) left for the orchestrator to decide.
- CP3 ready: standalone `focusLesson` (builds the chapter or galaxy scene with a synthetic progress when no map was shown; island framed in the upper/left part, the rest of the map hazed, keeper NPC from LESSON_META with hat + accessory and a turning beacon gem, wanderer hop-walks to the keeper); `showTimeline` (12 month islets on a clock-face ring, December at the top, four building types and a colour per month, lit months glow, two-line tags with event count or "Play to unlock", keyboard buttons picking `{kind:'month'}`); `showGift` (parcel drifts down beside the wanderer on the hero island); `celebrate` (instanced gem burst, one draw call); `setMotion`/`setPaused`; DOM fallback `src/world/fallback.ts` and context-loss swap after 2 s in `src/world/index.ts`.
- Gate: typecheck, build, 44 unit tests, 32 Playwright checks in tests/world (maps.spec.ts + cp3.spec.ts: label overlap incl. 844×390, Tab+Enter pick on maps and timeline, focusLesson on a fresh page, pause stops frames and survives a resize, context loss → fallback usable, budget) passed.
- Budget (calls/triangles): lesson-c1-keys 27/7,656 (desktop) 26/7,388 (mobile); lesson-final 35/10,276 (desktop) 29/8,124 (mobile); timeline 42/9,594; gift 29/8,454; galaxy 36/11,286; chapter-ch1 30/10,902. FPS with 4× CPU throttle on the GPU-less VPS (software GL): title 7.5, galaxy 6.5, chapter-ch1 8, timeline 7.5 (reported, not gated).
- Screenshots: /tmp/stellarorbit-shots/w1/{mobile,desktop}-{title,galaxy,chapter-ch1..ch4,lesson-c1-keys,lesson-final,timeline,gift}.png
- Vekil: lesson-c1-keys round 2 fits:true score 8 (review 20261220-2110-stellarorbit-w1-r2). Timeline did NOT pass in 3 rounds: round 3 fits:false score 7 (review 20261220-2110-stellarorbit-w1-r3); open points: card inner-space measure on the two-line month tags (0.56 desktop / 0.64 phone, limit 0.25), on 390 px the Dec/Nov and Jun/Jul tags crowd neighbouring islets, desktop month islets read small, lock order looks random with sample progress.
- Known gaps: the demo lesson panel is a stand-in for W2's dialogue panel; fps measured only on software GL.

## Sorular
-
