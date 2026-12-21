# STATE

## Şu an (2026-12-21 TR)
- **Build Your Bridge teslim edildi** (Yusuf, 2026-12-21). **Canlıda:** https://codekaya.github.io/stellarorbit/ (GitHub Pages). Canlı QA düzeltmeleri birleşti ve yayında (041d597): Settings kartı genişliği (yalnız üretimde CSS sırası), telefonda harita etiketi dokunması, dikey galakside Dojo/Settings çakışması, favicon 404, test seed'i. Orkestratör canlıda 1440/390 doğruladı: konsol hatası 0, 404 yok.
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

## Sıradaki (Full Orbit, teslim 2026-12-29 20:00 UTC)
- Yusuf'un geri bildirimi (2026-12-21): Two Keys çok iyi; Bölüm 1'in diğer oyunları çok basit, oynarken anlaşılmıyor, öğretmiyor, hemen bitiyor. Tasarımlar güzel; iş oyunları daha eğlenceli ve öğretici yapmak. Standart: `docs/game-standard.md` (rehberli ilk seviye, seviye başına bir fikir, hata nedenini söyler, 5-6 seviye).
- Görevler: `docs/tasks/g1-ch1-rework.md`, `g2-ch2.md`, `g3-ch3.md`, `g4-ch4-final.md`; worktree'ler `../stellarorbit-g1..g4`, Codex ajanları g1..g4; önizleme 8450-8453 (vite 5183-5186).
- Şu an yalnız g1 çalışıyor: örnek oyun `rezerv-butce`. g2-g4 Yusuf örneği onaylayana kadar bekliyor (kod yazmıyor). Onaydan sonra hepsi devam; her oyun Yusuf'a gösterilir.
- `Minigame.rounds` artık seviye sayısı (`number`).

## Açık sorunlar
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
- `npm run e2e` (reuseExistingServer) 5199'daki başka worktree sunucusunu yeniden kullanabilir; e2e gerçek 3D ile yavaş (SwiftShader, 30 sn beklemeler).
