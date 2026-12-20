# STATE

## Şu an
- Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit.md`. 2026 içeriği: `docs/content/stellar-2026.md` (14 doğrulanmış kart; "%253 büyüme" kullanılmaz).
- T1 (`t1-chain`) bitti ve main'e birleşti: agy review'dan geçti (`docs/reviews/t1-chain-agy.md`; 2 hata + 3 not düzeltildi), canlı testnet akışı geçti.
- T2 (`t2-game`, worktree `../stellarorbit-t2`): oynanabilir tam akış + pastel stil denemesi var. Yusuf stili beğenmedi ("seçtiğim referanslara benzememiş"); Yusuf'un verdiği karakterleri kullanmak zorunda değiliz.
- Canlı önizleme: https://vps.tail151d86.ts.net:8445/stellarorbit/?chain=mock (vite dev, t2 worktree, port 5180; tailscale serve 8445).

## Kararlar
- Yörünge (Orbit) konsepti.
- Arka uç yok: Vite + TS statik site, GitHub Pages.
- Anahtar tarayıcıda; passkey 29 Aralık sürümüne (Full Orbit).
- Oyun dili İngilizce. Repo public.
- Ünlü/telifli karakterler kullanılmaz.
- Köprü XLM'den başlar (oyuncuya TRY vermek ihraççı sırrı gerektirirdi; sır tarayıcıya girmez).
- Raven MCP OAuth ile bağlandı (token scratchpad'de, repoda değil).
- Tasarım referansı: Unpacking, Monument Valley 2, Islanders; ağır piksel istenmedi.

## Sıradaki
1. Yeni görsel yön: superpowers brainstorming görsel arkadaşıyla (mockup) Yusuf'la belirlenecek.
2. Onaydan sonra T2 yeni yöne çevrilecek.
3. T2 agy review + vekil (fits:true, puan ≥8) → birleşme.
4. GitHub Pages yayını.
5. README + video senaryosu + iki teslim metni.
6. Teslim: 05:59 TR (02:59 UTC, 2026-12-21).

## Açık sorunlar
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
