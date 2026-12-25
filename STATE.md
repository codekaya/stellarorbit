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
- **Yusuf kararı (2026-12-21): Fuel & Reserve canlıdaki haliyle kalır**; v1, v2 (Yüzen Ada) ve yol taslağı reddedildi, rework iptal. Ders: Yusuf çizim/taslaktan anlamıyor, oynanabilir şey görmek istiyor; hız önemli (ajan testleri yalnız o oyunun unit + e2e + 3 ekran görüntüsü; bölüm e2e/prod/vekil yalnız birleştirmede). (2026-12-22: Yusuf yeniden ele alınmasını istedi, bkz. balon.)
- Ajanlar (hc, impl-codex; hepsi kapalı):
  - **g1 = t97** (dal `g1-ch1-rework`): örnek hazır, DURDU, 'devam' bekliyor. agy bulguları ona henüz iletilmedi.
  - **g2 = t98, g3 = t99, g4 = t9b** (dallar `g2-ch2`, `g3-ch3`, `g4-ch4-final`, main 254aece'den): kod yazmadı (0 değişiklik). Görev dosyaları sonradan değişti (4860271): `fo-base`'den dallanmalılar.
  - fo-plan-review (agy) bitti, kapatıldı: `docs/reviews/full-orbit-plan-agy.md` (4 kritik, 5 önemli).
- agy bulguları: hepsi belgelere işlendi (4860271): can bitince aynı seviye; öğrenme şeridi Continue ile; "oyun hissi" kuralı; içerik korkulukları; varyant sahipleri (g2: gumruk·stablecoins + donen-yol·wallets, g4: yeter-cogunluk·speed); Final yönlendirme + Zaman Çizelgesi ekranı + Final yıldızları g4'te; ekran görüntüsü oyun başına 3; e2e kendi portunda. **Kodda henüz yapılmadı:** `fo-base` hazırlığı.
- **Şu an (2026-12-22): "Lift the Isles" canlıda** (Fuel & Reserve'in yeni oyunu, ışıkla ada yükseltme bulmacası, 5 seviye; Yusuf: "iyi, canlıya al"). Görev `docs/tasks/b2-lights.md`, review'lar `docs/reviews/b2-lights-idea.md` ve `b2-lights-agy.md`; vekil 3 turda 7, Yusuf kabul etti (açık not: masaüstünde sahne küçük). Balon (b1) reddedildi. Eski rezerv-butce dosyaları artık kullanılmıyor, silinebilir. **Yusuf (2026-12-22): Bölüm 1'in ilk 2 oyunu tamam, kalan 5'i sıkıcı, "ortada oyun yok"; önce onlar baştan yapılıyor, Bölüm 2 sonra.** Görev `docs/tasks/h1-ch1-puzzles.md`, fikir review'u `docs/reviews/h1-ideas.md` (kodu Claude yazıyor). Birincisi **"Sliding Coin" (Exchange Bridges, 6 seviye) canlıda** (2026-12-25, Yusuf: "iyi, canlıya al"; vekil 3 turda 7, açık not: tahta önden bakışlı, eğilirse kaydırma çapraz olur). Worktree silindi, önizleme kapalı; sıradaki oyun için yeniden açılır. Kalan: Check the Issuer, Code That Keeps Score, Five-Second Pages, Message in a Bottle. Diğer dört fikrin kusuru önce kağıtta düzeltilip yeniden puanlanacak. Yeni oyunlar için ölçü: el nesnenin üstünde, çözüm yazılı değil, her hamle dünyayı değiştirir, ödül görülür. Bölüm 2-4 planı: g2 önce `fo-base` (allowedHosts, PLAYWRIGHT_BASE_URL, ?preview=all, lessons bölme, howSteps id:variant, coach.ts caption + learnedStrip), g3/g4 ondan dallanır. Repo adı şimdilik stellarorbit kalır (Pages linki).
- Worktree klasörleri silindi (Yusuf, 2026-12-21); yalnız ana klasör kaldı, dallar duruyor (g1-ch1-rework ve t1..w3 yerelde + origin'de; g2-ch2, g3-ch3, g4-ch4-final yalnız yerelde). Yeni iş için worktree yeniden açılır; önizleme için vite.config.ts'e server.allowedHosts ['vps.tail151d86.ts.net'] gerekir.
- `Minigame.rounds` artık seviye sayısı (`number`).

## Açık sorunlar
- Full Orbit başvurusu: metin hazır (`docs/submission.md` (b)); DoraHacks girişi Yusuf'ta, formu Yusuf gönderir. İkincil kaynaklara göre yalnız 14-29 Aralık işi sayılır, video şart görünmüyor; çift teslim kuralı hâlâ doğrulanmadı (resmi sayfa otomatik okunamıyor).
- Yusuf'a açık sorular: fragmandaki kanıt kartı canlıdan yeniden çekilsin mi; ilk commit'teki araştırma notları için geçmiş yeniden yazımı.
- `npm run e2e` (reuseExistingServer) 5199'daki başka bir sunucuyu (ör. worktree açılırsa) yeniden kullanabilir; e2e gerçek 3D ile yavaş (SwiftShader).
