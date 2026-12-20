# STATE

## Şu an
T2 (`t2-game`) oynanabilir tam akış hazır ve push'lu: başlık, avatar, yörünge haritası, 5 gezegen (BIRTH/FUEL/TRUST/BRIDGE/GIFT mini oyunları), Dojo (Soroban liderlik + paylaşım kartı), "2026 on Stellar" (14 gerçek kart, `src/content/year2026.ts`), hediye linki talebi. MockChain üzerinde. Vitest + Playwright e2e (390/1440) geçiyor.

## Kararlar
- Yörünge (Orbit) konsepti.
- Arka uç yok: Vite + TS statik site, GitHub Pages.
- Anahtar tarayıcıda; passkey 29 Aralık sürümüne (Full Orbit).
- Oyun dili İngilizce.
- Repo public.
- Ünlü/telifli karakterler kullanılmaz.
- Köprü XLM'den başlar (oyuncuya TRY verilemez; issuer sırrı tarayıcıya girmez).
- Görsel yön (Yusuf, 2026-12-20): referanslar Unpacking / Monument Valley 2 / Islanders; dünya ve arayüz piksel değil (yumuşak pastel, süzülen ada-gezegenler, Nunito/Fredoka, yuvarlak butonlar); yalnız karakterler piksel.

## Sıradaki
1. T2: Yusuf'un ilk stil ekranlarına geri bildirimi bekleniyor; sonra masaüstü düzeltmeleri (harita adaları küçük, sahne adası büyük, FUEL göstergesi txbar altında), cila, vekil review (flow-b), 21:00 UTC ara hedef. T1 (`t1-chain`) paralel. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit.md`.
2. T3 orchestrator: birleştir, testnet varsayılan, Pages, README (2026 içeriğini T2 yaptı).
3. Teslim: 05:59 TR (02:59 UTC, 2026-12-21).

## Açık sorunlar
- Raven MCP OAuth girişi bekliyor.
- Full Orbit çift teslim kuralı doğrulanmadı.
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
