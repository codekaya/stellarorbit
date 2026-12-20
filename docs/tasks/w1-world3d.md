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
  celebrate(kind: 'star' | 'chapter'): void;
  onPick(cb: (target: PickTarget) => void): void;
}
```
Plus `src/world/index.ts`: `export function createWorld(): Promise<World>` (dynamic-imports three.js; returns the DOM fallback world when WebGL is unavailable). Semantics from the spec: promises resolve when the camera move ends (≤ 1.2 s, instant under reduced motion), never reject, a new call interrupts the old move. Lesson/chapter states come from `lessonState` / `chapterState` in `src/game/chapters.ts`; palettes, titles, NPC looks and seeds from `CHAPTERS`, `LESSON_META`, `HOME_PALETTE`, `FINAL_PALETTE`. Timeline pedestal glow: month = `Number(id.slice(0, 2))` for ids in `progress.events`.

## Kapsam
### Dokunulacak
`src/world/**` (scene, island kit, character, camera director, layouts, DOM labels, `fallback.ts`, `demo.ts` harness, `index.ts`), `public/world/**` (if any static asset is needed), `tests/world/**` (Playwright screenshots, perf check), `src/world/**/*.test.ts`.

### Dokunulmayacak
`src/chain/**`, `src/game/**`, `src/lessons/**`, `src/main.ts`, `index.html`, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css`, `src/world/api.ts`. If you need a dependency or a contract change, ask the orchestrator (`hc send t8g`) and wait.

## Kabul
- `npm run typecheck && npm test && npm run build` pass; `npx playwright test tests/world` passes.
- `?world=demo` shows every screen without lessons (buttons to switch: title, galaxy, each chapter with a sample progress, focus on each lesson, timeline, celebrate), with a sample `Progress` where some lessons are done, one current, the rest locked.
- Screenshots at 390 and 1440 saved to `/tmp/stellarorbit-shots/w1/` as `<mobile|desktop>-<title|galaxy|chapter-ch1|chapter-ch3|lesson-c1-keys|lesson-final|timeline>.png`.
- Budget: `renderer.info.render.calls ≤ 120` and `triangles ≤ 80000` on every screen (asserted in the Playwright test via a dev-only `window.__soWorldInfo()`); fps logged to the console on a 4× CPU-throttled run (reported, not gated: the VPS has no GPU).
- Reduced motion: moves become cut/cross-fade, bobbing stops. Context loss (`WEBGL_lose_context`) switches to the fallback and stays usable.
- Self-check: open your screenshots next to `05-monument-valley-2.jpg` and fix anything that looks generic, flat, crowded, dark or unlike the reference before reporting.

## Kontrol noktaları (STOP-AND-WAIT)
At each checkpoint: commit, push, `hc send t8g 'w1: checkpoint N hazır'` (add the screenshot paths), then STOP. Continue only after an explicit approval or feedback message from the orchestrator. Never start the next checkpoint on your own.
1. **Title only:** one hero island in Monument Valley style with real 3D depth (orthographic isometric camera, flat 3-tone pastel shading, fog, parallax clouds, bobbing, the wanderer), slow camera orbit, skeleton → canvas without a jump. Screenshots `*-title.png`.
2. **Galaxy + Chapter map:** four archipelagos, festival island, timeline ring position, lesson islands linked by stairs/bridges, done/current/locked looks, DOM labels, picking. Screenshots `*-galaxy.png`, `*-chapter-*.png`.
3. **Lesson zoom + Timeline:** `focusLesson` with NPCs (colour, hat, accessory from `LESSON_META`), wanderer walk, Timeline ring with 12 pedestals, `celebrate`, fallback, perf test. Remaining screenshots.

## Çıktı
Branch `w1-world3d` pushed. Update `## Durum` with screenshot paths, budget numbers per screen and known gaps. Report with `hc send t8g 'w1: …'`.

## Durum
bekliyor (W0 contract on `main` first)

## Sorular
-
