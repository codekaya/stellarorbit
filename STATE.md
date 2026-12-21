# STATE

## Şu an (2026-12-21 TR)
- g1-ch1-rework dalında yalnız rezerv-butce örneği 6 seviyeye çıktı, 5183 açık. Mobil/masaüstü mock gerçek girdi ve üretim önizlemesi geçti. Açılış vekili 8 (oyun içi ölçüm eksik). t8g "devam" diyene kadar diğer oyunlar bekliyor. Ayrıntı docs/tasks/g1-ch1-rework.md.
- **Canlıda:** https://codekaya.github.io/stellarorbit/ (GitHub Pages). Canlı QA düzeltmeleri birleşti ve yayında (041d597): Settings kartı genişliği (yalnız üretimde CSS sırası), telefonda harita etiketi dokunması, dikey galakside Dojo/Settings çakışması, favicon 404, test seed'i. Orkestratör canlıda 1440/390 doğruladı: konsol hatası 0, 404 yok.
- Bölüm 1 (7 oyun) testnet'te oynanabilir; Bölüm 2-4 + Final "Coming soon" (`chapters.ts` `PLAYABLE=['ch1']`; Bölüm 2 eklenince tek satır). `?unlock=all` oynanabilir bölümlerin derslerini açar.
- agy review'ları: W1, W2 CP1, Ch1 oyunları, W3 entegrasyonu (`docs/reviews/`); tüm kritik/önemli bulgular düzeltildi. Orkestratör doğruladı: typecheck 0, 124 vitest, build; e2e 64/64 (ajan).
- Liderlik tablosu yeni testnet kontratında: `CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT` (eskisinde 0.0 sn test kaydı vardı). Ayrıntı `docs/chain.md`.
- Share on X (yıldız ekranı + hediye kanıt kartı, yalnız oyun URL'si) + OG kartı (`public/og.png`).
- Vekil: W1 ekranları geçti (8). How to play paneli 3 turda 7'de kaldı (`20261220-2303-stellarorbit-r3`); Yusuf: "iyi, canlıya al".
- Tasarım: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`; plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`; görevler `docs/tasks/`; içerik `docs/content/`.

## Kararlar (Yusuf, 2026-12-20)
- Müfredat: 4 bölüm, 25 ders + Final (Meridian Lisbon), 73 olaylık 2026 zaman çizelgesi.
- Görsel: Monument Valley 2, gerçek 3D (three.js, ortografik izometrik, düz pastel). Piksel yok; arkadaşın karakterleri yok.
- Mini oyunlar yetişkin seviyesi (30-90 sn, 2-3 tur, kaybetme + skor).
- Kodu Codex yazar; agy review eder (yedek Claude). UI vekil çıtası fits:true ve ≥ 8.
- Canlıya çıkış onaylı ("iyi, canlıya al"). Build Your Bridge alanı: Payments & Remittances.
- Eski kararlar: arka uç yok, testnet, anahtar tarayıcıda, İngilizce, repo public, telifli karakter yok.

## Sıradaki (teslim: 2026-12-21 05:59 TR = 02:59 UTC)
- Bitti: jüri README'si + teslim metinleri (`docs/submission.md`); demo script'i `docs/demo-script.md`; 30 sn fragmanlar `docs/private/video/` (yatay + dikey, 60fps). Not: fragmandaki kanıt kartı sahnesi mock'tan testnet etiketine düzenlendi (önceki gerçek tx hash'iyle); Yusuf'a canlıdan yeniden çekim önerildi.
1. Yusuf: demo videosunu çeker.
2. Yusuf: Passport formu (GitHub bağlantısı, solo takım), 2026-12-21 05:59 TR'den önce.
3. Sonra Full Orbit (~12-29): Bölüm 2-4 + Final, Reflector + Passkey bonusu.

## Açık sorunlar
- Passport'ta GitHub bağlantısı ve takım yok (Yusuf yapacak).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
- `npm run e2e` (reuseExistingServer) 5199'daki başka worktree sunucusunu yeniden kullanabilir; e2e gerçek 3D ile yavaş (SwiftShader, 30 sn beklemeler).
