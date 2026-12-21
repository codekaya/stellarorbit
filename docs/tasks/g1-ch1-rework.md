# g1: Chapter 1 games to the depth standard

## Amaç
Rework the six Chapter 1 games that Yusuf found too simple and short, so they meet `docs/game-standard.md`; then the three variants of Chapter 1 templates that later chapters use. Spec for each template: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md` section "Minigames" (keep its mechanic, extend it to 5 to 6 levels with one idea per level).

## Kapsam
Order (report after each, then continue):
1. `rezerv-butce` (c1-lumens) — the sample game; Yusuf said "I did not understand how to solve it". Ideas to teach in levels: base reserve 1 XLM, 0.5 XLM per trustline/offer/data entry, the fee per operation (100 stroops), freeing reserve by removing an entry, surge pricing when the network is busy, mastery.
2. `gumruk` (c1-assets)
3. `yeter-cogunluk` (c1-ledgers)
4. `kur-koprusu` (c1-dex)
5. `sise-mesaj` (c1-gifts)
6. `kontrat-tamiri` (c1-contracts)
7. `donen-yol` (c1-keys): Yusuf liked it; only extend to 5 levels with one idea each and add the learned strip; keep its feel.
8. Variants (code + How to play entry; the lesson content is written by g2/g4): `gumruk · stablecoins` (c2-stablecoins), `donen-yol · wallets` (c2-wallets), `yeter-cogunluk · speed` (c4-consensus). Spec gives each variant's mechanic.

Touch: these template modules and their helpers/tests/css in `src/lessons/minigames/`, their `how-steps.ts` entries, the Chapter 1 entries in `src/lessons/content/lessons.ts` (minigame `rounds`, `goodScore`, prompt), Chapter 1 e2e.
Do not touch: `src/chain/**`, `src/world/**`, other chapters' lessons, templates owned by g2/g3/g4. Chain actions must keep working exactly as today (gumruk returns the real `trustOptions()` choice, kur-koprusu returns the unmodified live `PathQuote`, yeter-cogunluk returns caught `ledgers`).

## Kabul
`npm run typecheck && npm test && npm run build`; `npm run e2e` for Chapter 1 (also against `vite preview` of the build); screenshots of every level at 390 and 1440 to `/tmp/stellarorbit-shots/g1/`; standard rules 1 to 10 checked per game.

## Çıktı
Dev server for Yusuf: `npx vite --port 5183 --strictPort --host 127.0.0.1` (keep it running), seen at `https://vps.tail151d86.ts.net:8450/stellarorbit/?chain=mock&unlock=all#/lesson/<id>`. After each game: commit + push branch `g1-ch1-rework`, then `hc send t8g 'g1: <game> hazır — <teaching list in one line>'` and continue with the next game without waiting. Feedback from the orchestrator (hc) has priority over the order. If `git commit` is refused, say so in the hc message and continue.

## Durum
t8g talimatıyla yalnız rezerv-butce örneği oynanabilir. 6 seviye (1 XLM taban, kayıt başına 0.5 XLM, 100 stroop, kayıt kaldırma, yoğun ağ, birleşik bütçe). 5183 açık. Diğer oyunlar t8g "devam" diyene kadar bekliyor.
- Typecheck ve build geçti, 132 test geçti, 1 atlandı. Rezerv Playwright 390/1440 gerçek girdiyle altı seviyeden mock Friendbot kanıtına kadar geçti. Üretim önizlemesinde kanca dahil 4/4. 12 ekran görüntüsü /tmp/stellarorbit-shots/g1/. Tüm bölüm regresyonu ve ilk kez oynama süresi henüz ölçülmedi.
- Vekil 20261221-1054-stellarorbit-g1-r1, fits:true, 8. Açılışa puan verdi, Start sonrası ölçüm seçiciyi bulamadı. Görselleri koruma talimatı geçerli.

## Sorular
None.
