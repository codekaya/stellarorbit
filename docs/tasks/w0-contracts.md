# W0: shared contract (contracts)

Branch: `w0-contracts` (from `main`). Who: Codex (`impl-codex`). Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` (sections "Shared contract", "Visual spec" palettes, "NPCs and lesson meta"). Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`. Review applied: `docs/reviews/plan-v2-agy.md` (K2, K3, K5, Ö8 and small notes 1 and 2 land here).

## Amaç
Build the shared contract that W1 (3D world) and W2 (lessons) both depend on, so they can run in parallel without touching each other's files. After this merges to `main` these files are frozen (orchestrator-owned). Pure plumbing: no game logic, no world rendering.

## Kapsam
### Dokunulacak
- `src/game/types.ts`: exactly the spec block "`src/game/types.ts`".
- `src/game/chapters.ts`: exactly the spec block "`src/game/chapters.ts`":
  - `Palette` with `roof` and `stripes: [string, string, string]`; `HOME_PALETTE`, `FINAL_PALETTE` and the four chapter palettes copied from the spec palette table (all 9 columns).
  - `CHAPTERS` (titles "First Orbit", "Money World", "Wall Street Onchain", "Tomorrow's Network"; one-line English subtitles; lessons in curriculum order).
  - `LESSON_META` for all 26 ids: the English `title` from the spec table (e.g. `c1-keys` "Two Keys", `final` "Meridian Lisbon"), the NPC (name, colour, hat, accessory), `chapter`, and a 1-based `seed` = 100 × chapter number + index (c1-keys 101 … c1-contracts 107, c2 201…206, c3 301…306, c4 401…406, final 500).
  - `BOARD`, `setUnlockAll`, `chapterState`, `lessonState` exactly per the spec rules, plus `src/game/chapters.test.ts` (vitest) covering every rule branch, and checks that every title is English (no Turkish slug, no backtick), seeds are unique and 1-based.
- `src/world/api.ts`: exactly the spec block, including `showGift(): Promise<void>`, `setMotion(mode: Progress['motion']): void`, `setPaused(paused: boolean): void`.
- Stubs: `src/world/demo.ts` and `src/game/main.ts`, each only `export {};` (W1 and W2 replace them).
- `src/main.ts`: boot switch, `?world=demo` → `import('./world/demo')`, else `import('./game/main')`.
- `index.html` skeleton: `#world` with the CSS sky gradient (home palette), `#ui` overlay root, the game name "Stellar Orbit" in Fraunces painted before any JS, fonts preloaded, `<meta name="description">` rewritten for v2 (e.g. "Learn Stellar by playing: a calm 3D island game with real testnet transactions."), no "pixel", no em dash anywhere in the file.
- `public/fonts/`: self-hosted Fraunces and Nunito (OFL), woff2 (latin subset is enough), with their `OFL.txt` license files next to them. Take them from the official `google/fonts` repo (`ofl/fraunces`, `ofl/nunito`) or Fontsource; no CDN links at runtime.
- `src/theme.css`: `@font-face` rules, CSS variables for every palette (`--sky-top`, `--sky-bottom`, `--island`, `--island-shade`, `--accent`, `--fog`, `--roof`, `--stripe-1..3`, per scene via a `data-scene` attribute), panel tokens (cream `#fffaf4` at 92 to 96% opacity, radius 16 to 20 px, soft shadow), font tokens (Fraunces display, Nunito body). Light and warm only.
- `playwright.config.ts`: projects `mobile` (390×844) and `desktop` (1440×900); `use.baseURL: 'http://localhost:5199/stellarorbit/'`; `webServer: { command: 'npm run dev -- --port 5199 --strictPort', url: 'http://localhost:5199/stellarorbit/', reuseExistingServer: true }`; `testDir: 'tests'`. Make sure vitest does not pick up Playwright files (vitest `include` stays `src/**/*.test.ts`).
- `package.json`: add `three`, `@types/three`, `@playwright/test` pinned to exact versions (no `^`, no `~`; current stable at install time); script `"e2e": "playwright test"`. Commit the updated lock file.
- `src/chain/mock.ts` (one-time change, authorized by the orchestrator): `MockChain` persists `bal`, `trusted`, `fundTx` and the claimed gift secrets in `localStorage` key `so.mock.state` as JSON `{ owner: <public key>, bal, trusted, fundTx, claimedGifts }`. Load it in the constructor only when `owner` equals the current key's public key (otherwise ignore it); save after every change. No storage (node tests) → behave as today. Extend `src/chain/mock.test.ts`: state survives a new `MockChain` instance with the same `so.secret`; a different key ignores it; removing `so.mock.state` resets to empty; a claimed gift stays claimed after a "reload".

### Dokunulmayacak
`src/chain/types.ts`, `src/chain/stellar.ts`, `src/chain/config.ts`, `scripts/**`, `contracts/**`, everything under `src/world/**` and `src/game/**` beyond the files listed above, `src/lessons/**`, `docs/**` except this file's `## Durum` and `## Sorular`. No world rendering, no lesson logic. If something in the spec looks wrong, write it under `## Sorular` and ask (`hc send t8g`) instead of changing the spec.

## Kabul
- `npm run typecheck && npm test && npm run build` pass.
- `npx playwright test --list` runs without a config error (no tests needed yet).
- `chapters.test.ts` and the extended `mock.test.ts` pass; `src/chain/types.ts` and `src/chain/stellar.ts` show no diff against `main`.
- `npm run dev`, then `http://localhost:5199/stellarorbit/` shows the warm sky gradient and the title text with no console error; `?world=demo` loads without error (empty stub).
- `grep` finds no em dash and no "pixel" in `index.html`.

## Kontrol noktası (STOP-AND-WAIT)
One checkpoint, at the end: run the `Kabul` checks, commit, push the branch, `hc send t8g 'w0: checkpoint 1 hazır'` (with the test counts), then STOP. Continue only after an explicit approval or feedback message from the orchestrator. Next steps are the orchestrator's: agy review (`review-agy`, from the main repo folder), fixes checked by the orchestrator, merge to `main`; only then W1 and W2 start.

## Çıktı
Branch `w0-contracts` pushed. Update `## Durum` with the test counts, the pinned versions of `three`, `@types/three`, `@playwright/test`, and any open point. Report with `hc send t8g 'w0: …'`.

## Durum
- CP1 inceleme düzeltmeleri hazır. Tip kontrolü ve derleme geçti. Vitest'te 32 test geçti (7 chapters, 12 mock), 1 canlı testnet testi `LIVE=1` gerektirdiği için atlandı.
- `three` 0.187.0, `@types/three` 0.187.0 ve `@playwright/test` 1.66.1 sabitlendi. Fontsource Variable Latin woff2 ve OFL lisansları alındı (Fraunces 5.3.2, Nunito 5.3.1).
- Chromium'da geliştirme ve üretim önizlemesi, 390×844 ve 1440×900, JS kapalı, normal ve demo açılışları geçti (12/12). Gerçek yenilemede MockChain bakiyesi, fonlama ve hediye kaydı doğrulandı.
- `npx playwright test --list` yapılandırmayı okudu, test bulunmadığı için 1 döndü. `--pass-with-no-tests` ile çıkış 0. E2E testleri W2'de. Donmuş zincir dosyaları main ile aynı.
- agy Ö1 ve küçük not 1 giderildi. Aynı MockChain örneğinde sıfırlama, anahtar silme/değiştirme, sonradan eklenen anahtarı kullanma ve sıfırlama sırasında bekleyen işlemleri iptal etme test edildi.
- Ö2 giderildi. Chromium'da tam ekran HUD altındaki dünya düğmesi ve UI düğmesi fare ve dokunmayla çalıştı. Orkestratörün son kontrolü bekleniyor.

## Sorular
-
