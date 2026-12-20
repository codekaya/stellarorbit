# STATE

## Şu an (2026-12-20 ~23:50 TR)
- **Canlıda:** https://codekaya.github.io/stellarorbit/ (GitHub Pages). `w3-integrate` main'e birleşti (68f1e3b).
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
1. Jüri için README.
2. Teslim metinleri (Build Your Bridge, Payments & Remittances).
3. Demo videosu: Yusuf çekiyor (script sohbette verildi); 30 sn fragman `docs/private/video/`'ya render ediliyor.
4. Yusuf: Passport'ta GitHub bağlantısı + solo takım (teslim için şart).
5. Sonra Full Orbit (~12-29): Bölüm 2-4 + Final, Reflector + Passkey bonusu.

## Açık sorunlar
- Passport'ta GitHub bağlantısı ve takım yok (Yusuf yapacak).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
- `npm run e2e` (reuseExistingServer) 5199'daki başka worktree sunucusunu yeniden kullanabilir; e2e gerçek 3D ile yavaş (SwiftShader, 30 sn beklemeler).
