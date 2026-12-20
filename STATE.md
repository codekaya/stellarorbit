# STATE

## Şu an (2026-12-20 ~21:35 TR)
- Oyunun adı **Stellar Atlas**; repo adı ve yollar `stellarorbit` kalır.
- Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`. Görevler: `docs/tasks/`. İçerik: `docs/content/`.
- Codex 5 saatlik sınıra ~20:30'da takıldı (23:33'te açılır); Yusuf onayıyla W1/W2'yi Claude (impl-claude) devraldı.
- W0 main'de. T1 (`t1-chain`) main'de, testnet'te çalışıyor.
- W1 (`w1-world3d`): CP1 başlık + CP2 haritalar Yusuf onaylı; agy review düzeltildi. CP3: ders yakınlaşması vekil 8 geçti; 2026 Timeline vekil 3 turda geçemedi (puan 7: etiket iç boşluğu, 390px'te Dec/Nov ve Jun/Jul sıkışması, küçük ay adacıkları) → **Yusuf'un kararı bekleniyor**.
- W2 (`w2-lessons`, `w2b-games` birleşti): Bölüm 1'in 7 oyunu bitti (donen-yol ve rezerv-butce onaylı; ipucu isteği üzerine tüm oyunlara ortak How-to-play + takılınca ipucu eklendi). Settings, dojo, gift karşılama, Ch1 e2e 8/8 hazır.
- agy review Ch1 oyunları: 2 kritik, 6 önemli, 3 küçük (`docs/reviews/ch1-games-agy.md`); `w3-integrate`'te düzeltiliyor.
- W3 (`w3-integrate`, worktree `../stellarorbit-w2`) sürüyor: gerçek World bağlı, varsayılan testnet, `?unlock=all`, yalnız ch1 oynanabilir (`PLAYABLE=['ch1']`, orkestratör onaylı), diğerleri 'Coming soon'.
- Önizlemeler: 8445 (w1, :5180), 8447 (w2/w3, :5181), 8448 (w2b, :5182).

## Kararlar (Yusuf, 2026-12-20)
- Hackathon izi: Build your Bridge, alan Payments & Remittances. Olası bonus: Reflector + Passkey Kit.
- Müfredat: 4 bölüm, 25 ders + Final (Meridian Lisbon), 73 olaylık 2026 zaman çizelgesi.
- Görsel: Monument Valley 2, gerçek 3D (three.js, ortografik izometrik, düz pastel). Piksel yok; arkadaşın karakterleri yok.
- Mini oyunlar: 17 yetişkin seviyesi şablon (30-90 sn, 2-3 tur, kaybetme + skor).
- Kod: Codex (şimdilik Claude); review agy (yedek Claude). UI vekil çıtası fits:true ve ≥8. Her CP'de Yusuf onayı.
- Teslimde yalnız Bölüm 1 oynanabilir; Bölüm 2-4 + Final 'Coming soon'.
- Final süresi yerel; `PlanetId` donmuş. Arka uç yok, testnet, anahtar tarayıcıda, İngilizce, repo public.

## Sıradaki
1. W3 bitir → orkestratör kontrolleri → birleşik yapıda vekil → main'e birleştir.
2. GitHub Pages → README + teslim (son teslim 2026-12-21 05:59 TR).

## Açık sorunlar
- W1 CP3 Timeline vekil 7: Yusuf kararı.
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları; geçmiş yeniden yazımı Yusuf'a soruldu.
