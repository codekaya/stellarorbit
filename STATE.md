# STATE

## Şu an
- İskelet + plan + görev dosyaları main'de. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit.md`.
- 2026 içeriği: `docs/content/stellar-2026.md` (14 doğrulanmış kart; "%253 büyüme" doğrulanamadı, kullanılmaz).
- 2026-12-20 15:25 UTC'de başlatıldı:
  - T1: impl-codex, hc `so-t1b`, worktree `../stellarorbit-t1`, dal `t1-chain`, hedef 20:30 UTC.
  - T2: impl-claude, hc `so-t2`, worktree `../stellarorbit-t2`, dal `t2-game`, ara hedefler 18:30 / 21:00 UTC; 2026 bölümünü de T2 yapıyor.
- T1 bitti (dal `t1-chain`): StellarChain + Soroban testnette, canlı testnet akışı geçti; agy review sürüyor.
- Tasarım referansı seçildi (2026-12-20): Unpacking, Monument Valley 2, Islanders; ağır piksel istenmedi (AGENTS `## Tasarım çıtası`). T2 bu yeni yönle devam ediyor.

## Kararlar
- Yörünge (Orbit) konsepti.
- Arka uç yok: Vite + TS statik site, GitHub Pages.
- Anahtar tarayıcıda; passkey 29 Aralık sürümüne (Full Orbit).
- Oyun dili İngilizce.
- Repo public.
- Ünlü/telifli karakterler kullanılmaz.
- Köprü XLM'den başlar (oyuncuya TRY vermek ihraççı sırrı gerektirirdi; sır tarayıcıya girmez).
- Raven MCP OAuth ile bağlandı (oturum dışından curl ile; token scratchpad'de, repoda değil).

## Sıradaki
1. T1 + T2 birleşme.
2. GitHub Pages yayını.
3. review-agy + vekil.
4. README + video senaryosu + iki teslim metni.
5. Teslim: 05:59 TR (02:59 UTC, 2026-12-21).

## Açık sorunlar
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
