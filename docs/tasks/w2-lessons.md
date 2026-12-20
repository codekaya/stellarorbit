# W2: lessons, games and game shell (lessons)

Branch: `w2-lessons` (own worktree, from `main` after W0). Who: Codex (`impl-codex`). Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` (sections "Screens", "Lesson flow and stars", "Shared contract", "Curriculum", "Timeline events", "Minigames"). Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`.

## Amaç
Everything the player does: lesson runner overlay, the 17 game templates with their variants, the 25 lessons and the Final, the 73-event Timeline, progress/stars/unlocks, chain integration, gift landing, dojo and settings. Built against `FakeWorld` (a plain 2D `World` you write) so it can run in parallel with W1. Games are adult-level skill/puzzle games: 30 to 90 s, 2 to 3 escalating rounds, a fail state and a score, no tap-to-pass. The previous games were rejected as childish; the bar is high.

Contract files already on `main` (read-only for you): `src/game/types.ts` (`ChapterId`, `LessonId`, `Lesson`, `Minigame`, `MinigameId`, `MinigameResult`, `Quiz`, `TimelineEvent`, `Progress`, `Resume`, `View`, `LessonState`, `ChapterState`), `src/game/chapters.ts` (`CHAPTERS`, `LESSON_META`, `BOARD`, `chapterState`, `lessonState`, `setUnlockAll`), `src/world/api.ts`:
```ts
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
Call `world.setMotion(progress.motion)` at boot and on every Settings change; `world.setPaused(true)` while a mini-game, Settings or Dojo overlay covers the world (false when it closes); `world.showGift()` on the gift landing. `FakeWorld` implements all of these (no-ops are fine for motion/pause).
Chain: use only the `Chain` interface (`src/chain/types.ts`); `?chain=mock|testnet`, default testnet; `StellarChain` dynamic-imported. Live ledgers for `yeter-cogunluk`: Horizon `ledgers` stream with `horizonUrl` from `src/chain/config.ts` (read-only import); synthetic 5 s ticks on mock; wait at most 12 s for a live ledger, then fall back to synthetic ticks labelled "(offline)". On mock, ledger numbers on the proof card are labelled "(mock)" and not linked.

`MockChain` keeps balances, trustlines, the funding tx and claimed gifts in `localStorage` `so.mock.state` (W0), so mock reloads behave like testnet. Settings "Reset progress" and "Forget browser key" must also remove `so.mock.state`.

Rules from the agy plan review (`docs/reviews/plan-v2-agy.md`), all also in the spec:
- Chain action runs in the standard `chain` step after the win for every lesson, `fundWithFriendbot` included (no parallel start).
- Resume guard is `progress.resume.tx` (the current attempt), never `progress.txs[id]`; a replay starts a fresh `resume` and re-runs the chain action.
- `kur-koprusu`: always `XLM` → `USDC`; `choice` is the unmodified live `PathQuote` from `quotePaths('XLM', 'USDC', '10')` matching the final open r3 route; the closed bridge is `TRY` or `BRL`.
- Mini-games use 2D Canvas, SVG or DOM only; never a second `WebGLRenderer`.
- Timeline: `secondary: true` for exactly the 10 ids in the spec, shown with a `Reportedly` badge; strip the trailing `*(secondary…)*` tag from bodies.
- Template mechanics and controls exactly as in the spec "Templates" (including the added rules for `donen-yol`, `rezerv-butce`, `yeter-cogunluk`, `gumruk` `stablecoins`, `kontrat-tamiri`, `merchant-fees`, `havuz` r3, `saldiri` votes, `magara`, `zaman-cizelgesi` r1 clues, `final-patron` 3+4+5 questions).

## Kapsam
### Dokunulacak
`src/game/**` except `types.ts` and `chapters.ts` (`main.ts` replacing the W0 stub, `progress.ts`, `router.ts`, `sfx.ts`, `settings.ts`, `dojo.ts`, `gift.ts`, `fake-world.ts`, tests), `src/lessons/**` (`runner.ts`, `minigames/<id>.ts` for all 17, `content/lessons.ts`, `content/timeline.ts`, tests), overlay markup and styles inside `#ui` (in your own CSS under `src/lessons/` / `src/game/`; the `index.html` skeleton itself is orchestrator-owned: ask if it must change), `tests/e2e/**`.

### Dokunulmayacak
`src/chain/**`, `src/world/**`, `src/game/types.ts`, `src/game/chapters.ts`, `src/main.ts`, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css`. Need a dependency or a contract change: ask the orchestrator (`hc send t8g`) and wait.

## Kabul
- `npm run typecheck && npm test && npm run build && npm run e2e` pass.
- vitest: progress load/save/migrate (invalid data → fresh, never throws), stars rule, unlock rules via `lessonState`, timeline unlock on first star, resume (a tx that succeeded in the current attempt, `resume.tx`, is never re-sent; a replay re-runs it), each game's scoring/fail logic as pure functions.
- Content integrity test: 26 lessons, ids match `LessonId`; each has a quiz with exactly 3 options and a valid answer, 3 to 6 dialogue lines ≤ 110 chars, non-empty `sources`, `npc`/`title` equal `LESSON_META`, `minigame.id`/`variant` per the spec mapping; 73 timeline events with the spec ids in file order; every event id referenced by exactly one lesson; every source URL appears in `docs/content/*.md`; no em dash in game text.
- Playwright e2e on `?chain=mock&test=1` plays all Ch1 lessons (game via `window.__so.win()`, proof card with explorer link, quiz, stars) at 390 and 1440 with no console errors; plus one lesson of each other chapter with `?unlock=all`, the gift landing (`#gift=` claimed and already-claimed) and a reload mid-lesson that resumes the same step.
- Screenshots to `/tmp/stellarorbit-shots/w2/` as `<mobile|desktop>-<lesson-id>-<dialogue|game-r1|game-r3|proof|quiz|stars>.png` plus `timeline`, `dojo`, `settings`, `gift`.
- Every game: touch and keyboard, reduced-motion path, a visible fail state and score, 30 to 90 s on a normal play.
- Self-check: look at your screenshots and fix anything childish, crowded, dark or generic before reporting.

## Kontrol noktaları (STOP-AND-WAIT)
At each checkpoint: run that checkpoint's gate line (not the full `Kabul`, except where stated), commit, push, `hc send t8g 'w2: checkpoint N hazır'` (add screenshot paths and how to play it), then STOP. Continue only after an explicit approval or feedback message from the orchestrator. Never start the next checkpoint on your own. Each lesson's content lands with its game's batch. Order is a vertical slice: Ch1 is shippable end to end at checkpoint 3 (Build Your Bridge deadline).
1. Runner + progress + router + FakeWorld + **only `donen-yol`**, fully playable in lesson `c1-keys` (dialogue → game → `ensureAccount` → proof → quiz → stars; mock and testnet).
   Gate: `npm run typecheck && npm run build` + unit tests for runner/progress/resume/`donen-yol` + screenshots.
2. The rest of Ch1: `rezerv-butce`, `yeter-cogunluk` (base), `gumruk` (base), `kur-koprusu`, `sise-mesaj`, `kontrat-tamiri` + all Ch1 lesson content.
   Gate: typecheck + build + unit tests (each new game's scoring/fail logic) + screenshots.
3. Gift landing + Dojo + Settings + Ch1 e2e on `?chain=mock&test=1` (all Ch1 lessons, gift claimed and already-claimed, reload mid-lesson resumes the same step). Ch1 is now shippable end to end.
   Gate: `npm run typecheck && npm test && npm run build && npm run e2e` (Ch1 part) + screenshots.
4. Ch2 and Ch3: `gumruk` `stablecoins`, `kasa-yarisi` (+ `send-home`), `kontrol-paneli` (+ `merchant-fees`), `donen-yol` `wallets`, `havuz` (+ `stable-pool`), `zaman-cizelgesi` (+ `plumbing`), `kahin`, `saldiri` (+ `year-2026`) + Ch2/Ch3 content.
   Gate: typecheck + build + unit tests + screenshots.
5. Ch4: `magara`, `robot-dukkan` (+ `delegation`), `yeter-cogunluk` `speed`, `kuantum`, `zaman-cizelgesi` base + Ch4 content.
   Gate: typecheck + build + unit tests + screenshots.
6. Final (`final-patron`), Timeline (73 events), content-integrity test, full e2e.
   Gate: the full `Kabul` above.

## Çıktı
Branch `w2-lessons` pushed. Update `## Durum` with screenshot paths, test counts and known gaps. Report with `hc send t8g 'w2: …'`.

## Durum
Checkpoint 1 onaylandı (orkestratör onayı; agy review düzeltmeleri yapıldı). Claude devraldı, Codex WIP 7cd9fa5 üstüne.
- Oynanış: `http://127.0.0.1:5181/stellarorbit/?lesson=c1-keys&chain=mock` doğrudan mini oyunu açar; tam ders: `?chain=mock#/lesson/c1-keys` (diyalog → donen-yol 3 tur → ensureAccount → kanıt → quiz → yıldız).
- Testler: 49 geçti, 1 atlandı (canlı). Yeni: `src/game/progress.test.ts`, `src/lessons/runner.test.ts`, `src/lessons/minigames/path.test.ts`.
- Playwright ile 390 ve 1440'ta uçtan uca oynandı (halkalar çözüldü, seçim kartları yanıtlandı), konsol hatası yok; kusursuz bot oyunu ~30-37 sn.
- Ekran görüntüleri: `/tmp/stellarorbit-shots/w2/<mobile|desktop>-c1-keys-<dialogue|game-r1|game-choice|game-fail|game-r1-win|game-r3|proof|quiz|stars>.png`.
- Bilinen boşluklar: sfx boş (no-op), testnet akışı tarayıcıda denenmedi (yalnız mock), e2e ve reload-resume CP3'te.

Checkpoint 2 (Claude'un payı) hazır.
- Yapıldı ve push edildi: `rezerv-butce` (c1-lumens, fundWithFriendbot), `yeter-cogunluk` base (c1-ledgers, canlı Horizon ledger zili, mock 5 sn, 12 sn sonra "(offline)" yedek; çevrimdışı sentetik numaralar kanıta yazılmaz), `gumruk` base (c1-assets, trustOptions'tan gerçek seçenekle addTrustline). Üçünün ders içeriği `src/lessons/content/lessons.ts`'de.
- Ortak altyapı: `src/lessons/minigames/index.ts` (oyun kaydı), `src/lessons/actions.ts` (zincir eylemleri), `src/lessons/proof.ts` (tx / ledger / açık anahtar kanıt kartı, tüm kaynaklar), `src/lessons/minigames/frame.ts` (ortak oyun çerçevesi), `src/lessons/minigames/coach.ts` + `coach.css` (Yusuf isteği: 3 adımlı canlı çizimli "How to play" + 10 sn hareketsizlik / yanlış hamlede tek satır ipucu; Dönen Yol dahil tüm oyunlarda; somut tur hedefleri).
- agy CP1 review (ana repoda `docs/reviews/w2-agy.md`) Ö1-Ö5 + 3 küçük not düzeltildi; ilerleme anahtarı `so.v2.progress` (mock: `so.v2.progress.mock`, orkestratör onayladı). Mobil oyun başlıkları uzunluğa göre küçülüyor.
- Doğrulama: typecheck + 72 test (1 canlı atlandı) + build geçti; Playwright ile 390 ve 1440'ta oynandı, konsol hatası yok.
- Ekran görüntüleri: `/tmp/stellarorbit-shots/w2/<mobile|desktop>-<c1-lumens|c1-ledgers|c1-assets>-<howto|game-r1|game-r3|game-fail|proof|quiz|stars|dialogue>.png` ve `*-hint.png`.
- Oynanış: `http://127.0.0.1:5181/stellarorbit/?lesson=<id>&chain=mock` doğrudan oyunu açar.
- Bilinen boşluklar: rezerv-butce r2'de plan "4 yeni parça + 1 eski teklif" olarak yorumlandı (spec "5 parça, 4 sığar"); sfx hâlâ boş; testnet akışı tarayıcıda denenmedi; kur-koprusu, sise-mesaj, kontrat-tamiri paralel ajanda (w2b-games).

Checkpoint 3 hazır.
- Settings (`src/game/settings.ts`, `#/settings`, başlık ekranında ve galaksi altında bağlantı): ses aç/kapa, hareket System/Reduce/Full (kaydedilir, `body.still` + world.setMotion), tarayıcı anahtarını göster/kopyala, ilerlemeyi sıfırla (anahtar kalır), anahtarı unut; onaylar satır içinde.
- Dojo (`src/game/dojo.ts`, `#/dojo`): BOARD'daki beş Soroban tablosu sekmeli, iskelet yükleme, "You" satırı, en iyi süre tahtadakinden iyiyse "Submit best", tx bağlantısı, hata metinleri.
- Gift (`src/game/gift.ts`): `#gift=` her şeyden önce okunur ve adres çubuğundan hemen silinir; world.showGift; açıldı / zaten açılmış / bozuk bağlantı / ağ hatası (tekrar dene).
- Ses: `src/game/sfx.ts` yumuşak sentez sesler (tap, turn, pickup, win, loss), Settings'ten kapatılır; artık runner'a bağlı.
- Ch1 e2e: `tests/e2e/ch1.spec.ts` (mock): mevcut tüm Ch1 dersleri sırayla (diyalog, How to play, kanıt, doğru quiz, yıldız), ders ortasında yenileme (adım ve tx hash korunur), gift açıldı/zaten açılmış/bozuk, Dojo gönderimi, Settings hareket kalıcılığı + sıfırlama. 390 ve 1440'ta 8/8, iki tekrarda 16/16. Henüz olmayan dersler (c1-dex, c1-gifts, c1-contracts) w2b birleşince kendiliğinden dahil olur.
- e2e'nin yakaladığı hata düzeltildi: doğrudan bağlantıyla açılan kilitli ders yenilenince haritaya atıyordu; devam eden ders artık açık kalır.
- Not: 5199 portunu w1 worktree'nin dev sunucusu tutuyor; `npm run e2e` mevcut sunucuyu yeniden kullandığından yanlış kodu test eder. Bu çalışmada geçici bir config ile 5181'e karşı koşuldu.
- Doğrulama: typecheck 0, 72 test (1 canlı atlandı), build geçti.
- Ekran görüntüleri: `/tmp/stellarorbit-shots/w2/<mobile|desktop>-<settings|dojo|galaxy-links|gift|gift-claimed|gift-already>.png`.

CP2 (w2b-games, Claude): kur-koprusu (c1-dex), sise-mesaj (c1-gifts), kontrat-tamiri (c1-contracts) hazır, Yusuf onayı bekliyor.
- Oynanış: `?chain=mock&lesson=c1-dex`, `c1-gifts`, `c1-contracts` (önizleme https://vps.tail151d86.ts.net:8448/stellarorbit/).
- Her oyunda ortak howTo (3 adım) + Coach ipucu (10 sn ya da yanlış hamle), somut tur hedefi.
- Zincir: pathPay (r3 rotasının canlı teklifi, değiştirilmeden), createGift("5") + link kartı (kopyala/paylaş), submitScore (BOARD derslerinden en hızlı bestMs). Action imzasına `p: Progress` eklendi (gift linki ve pano seçimi için).
- Testler: bridges.test.ts, bottle.test.ts, contract.test.ts, source-label.test.ts; toplam 99 geçti, 1 atlandı. Typecheck + build geçti.
- Ekran görüntüleri: /tmp/stellarorbit-shots/w2/<mobile|desktop>-<c1-dex|c1-gifts|c1-contracts>-*.png (howto, r1, hint, fail, r2, r3, proof).
- Bilinen boşluklar: testnet akışı tarayıcıda denenmedi (yalnız mock); mock'ta c1-dex pathPay için c1-assets USDC trustline gerekir.

## Sorular
-
