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
- Mini oyunlar yetişkin seviyesi; 2026-12-21'den itibaren 5-6 seviye, oynarken öğretir (`docs/game-standard.md`).
- Kodu Codex yazar; agy review eder (yedek Claude). UI vekil çıtası fits:true ve ≥ 8.
- Canlıya çıkış onaylı ("iyi, canlıya al"). Build Your Bridge alanı: Payments & Remittances.
- Eski kararlar: arka uç yok, testnet, anahtar tarayıcıda, İngilizce, repo public, telifli karakter yok.

## Sıradaki (Full Orbit, teslim 2026-12-29 20:00 UTC) — DEVİR NOTU 2026-12-21 ~11:30 TR
- Yusuf'un istekleri (2026-12-21): Two Keys çok iyi; Bölüm 1'in diğer oyunları basit, oynarken anlaşılmıyor, öğretmiyor, hemen bitiyor. Tasarımlar güzel, dokunma; oyunlar daha EĞLENCELİ ve ÖĞRETİCİ olsun. "Hemen yap, gün gün bölme, kodu Codex yazsın." "Önemli olanı direkt sonuç olarak göster ki reddedersem boşuna uğraşılmasın": geniş işe başlamadan önce tek örnek göster.
- Standart: `docs/game-standard.md` (agy review sonrası güncel). Görevler: `docs/tasks/g1-ch1-rework.md`, `g2-ch2.md`, `g3-ch3.md`, `g4-ch4-final.md`.
- **Fuel & Reserve: v1 ve v2 (Yüzen Ada, g1 e7735b1) reddedildi** (Yusuf: "çok daha kötü, anlaşılmıyor"; mecaz anlamsız, ne yapacağı belli değil, konu sıkıcı). Yusuf'un seçtiği yön: Two Keys gibi yol (Wick kapıya yürür, her köprü kesedeki bir jetonu = 0.5 XLM kilitler, her taş çevirme bir işlem = ücret; 2 kilitli jeton = 1 XLM minimum). Artık kod yazılmadan önce taslak gösteriliyor: https://claude.ai/artifact/UCKqt9E8eM7T6cSihUU15x (3 kare + 6 seviye). Onaylanırsa g1'e (t97) yaz; testler yalnız o oyunun testleri + 3 ekran görüntüsü (Yusuf: hız önemli). g2-g4 boşta bekliyor.
- Açık ajanlar (hc, hepsi impl-codex, `--outlive-parent`):
  - **g1 = t97** (`../stellarorbit-g1`, dal `g1-ch1-rework`, vite 5183 → 8450): örnek hazır, DURDU, 'devam' bekliyor. agy bulguları ona henüz iletilmedi (Yusuf oynarken oyun değişmesin diye).
  - **g2 = t98, g3 = t99, g4 = t9b** (`../stellarorbit-g2..g4`, dallar `g2-ch2`, `g3-ch3`, `g4-ch4-final`, main 254aece'den): DURDURULDU, kod yazmadı (doğrulandı: 0 değişiklik). Görev dosyaları sonradan değişti (4860271): `fo-base`'den dallanmalılar.
  - fo-plan-review (agy) bitti, kapatıldı: `docs/reviews/full-orbit-plan-agy.md` (4 kritik, 5 önemli).
- agy bulguları: hepsi belgelere işlendi (4860271): can bitince aynı seviye; öğrenme şeridi Continue ile; "oyun hissi" kuralı; içerik korkulukları; varyant sahipleri (g2: gumruk·stablecoins + donen-yol·wallets, g4: yeter-cogunluk·speed); Final yönlendirme + Zaman Çizelgesi ekranı + Final yıldızları g4'te; ekran görüntüsü oyun başına 3; e2e kendi portunda. **Kodda henüz yapılmadı:** `fo-base` hazırlığı.
- Onaydan sonra sıra: (1) g1'e agy bulgularını ilet (base reserve ifadesi, can/şerit kuralları, zincir korumaları, Level N/M) + ortak caption/learnedStrip'i coach.ts'e çıkarsın; (2) orkestratör `fo-base` dalı: main + onaylı örnek + coach ortak bileşenleri + `src/lessons/content/ch1..ch4.ts, final.ts` bölme + howSteps `id:variant` + `?preview=all` bayrağı + PLAYWRIGHT_BASE_URL; (3) g2-g4 worktree'lerini fo-base'e taşı, 'devam' gönder; (4) her oyunun ilkini Yusuf'a göster; (5) sonunda agy kod review'u + vekil, sonra main/canlı (main'e push = Pages deploy).
- Yerel, commit edilmemiş: g1-g4 `vite.config.ts`'e `server.allowedHosts: ['vps.tail151d86.ts.net']` eklendi (önizleme "host not allowed" veriyordu). fo-base'e commit edilmeli.
- `Minigame.rounds` artık seviye sayısı (`number`).

## Açık sorunlar
- Full Orbit kuralları (çift teslim, eski kod) doğrulanmadı: DoraHacks sayfası otomatik okunamıyor (405); Yusuf sayfadan yapıştırmalı.
- Yusuf'a açık sorular: fragmandaki kanıt kartı canlıdan yeniden çekilsin mi; ilk commit'teki araştırma notları için geçmiş yeniden yazımı.
- Eski yardımcı sunucular açık: vite 5180 (w1), 5181 (w2), python 5190 (fragmanlar, 8449). Eski worktree'ler: t1, t2, w0, w1, w2, w2b.
- `npm run e2e` (reuseExistingServer) 5199'daki başka worktree sunucusunu yeniden kullanabilir; e2e gerçek 3D ile yavaş (SwiftShader).
