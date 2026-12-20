# STATE

## Şu an
- W1 CP2 Yusuf onayladı; CP2 düzeltmeleri + agy review düzeltmeleri + CP3 (ders yakınlaşması, zaman tüneli, hediye, kutlama, fallback) hazır, Yusuf onayı bekliyor. Testler ve build geçti; vekil: ders ekranı 8 geçti, zaman tüneli 3 turda 7'de kaldı. Ayrıntı `docs/tasks/w1-world3d.md` Durum.
- v2 tasarım: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`. Görevler: `docs/tasks/w0-contracts.md`, `docs/tasks/w1-world3d.md`, `docs/tasks/w2-lessons.md`.
- agy plan review (`docs/reviews/plan-v2-agy.md`, 17 bulgu) spec, plan, görevler ve AGENTS.md'ye uygulandı.
- İçerik: `docs/content/stellar-2026.md` (14 kart) + `docs/content/stellar-2026-timeline.md` (73 olay).
- T1 (`t1-chain`) main'de, testnet'te çalışıyor. `t2-game` görseli reddedildi; yalnız progress/sfx/tx/e2e mantığı taşınabilir.
- W0 CP1 agy düzeltmeleri hazır (`w0-contracts`). MockChain aynı oturumda sıfırlama ve anahtar değişimini izliyor. HUD tıklama önceliği düzeltildi. Tip kontrolü, derleme, 32 test ve Chromium fare/dokunma kontrolü geçti. 1 canlı test atlandı.

- W2 tamam: Ch1'in yedi oyunu (w2-lessons + w2b-games), Gift, Dojo, Settings, ses, Ch1 e2e.
- W3 entegrasyonu `w3-integrate`'te hazır, orkestratör kontrolü bekliyor: W2 (w2-lessons + w2b-games) ve W1 (w1-world3d, zaman tüneli düzeltmesi 4409de2 dahil) birleşti; oyun gerçek World (createWorld) ile çalışıyor, FakeWorld yalnız testte (`?chain=mock&test=1&world=fake`); testnet varsayılan; başlık Stellar Atlas.
- `chapters.ts`'te `PLAYABLE=['ch1']` (orkestratör onayı): Bölüm 2-4 ve Final "Coming soon" kilitli; `?unlock=all` oynanabilir bölümlerin tüm derslerini açar. Bölüm 2 eklenince PLAYABLE'a tek satır.
- agy Bölüm 1 oyun review'u (2 kritik, 6 önemli, 3 küçük) düzeltildi, her biri test ile (`src/lessons/actions.test.ts`, `tests/e2e/review-fixes.spec.ts`, bottle testi).
- Testnet'te Bölüm 1 390 ve 1440'ta uçtan uca koşuldu (dev sunucuda `?test=1` kazanma kancasıyla; oyunlar mock'ta elle/otomasyonla oynandı): 5 gerçek tx + hediye açma Horizon'da doğrulandı, konsol hatası yok.

## Kararlar (Yusuf, 2026-12-20)
- Müfredat onaylı: 4 bölüm, 25 ders + Final (Meridian Lisbon), 73 olaylık 2026 zaman çizelgesi.
- Görsel: Monument Valley 2, gerçek 3D derinlik (three.js, ortografik izometrik kamera, düz pastel). Piksel yok; arkadaşın karakterleri kullanılmıyor.
- Mini oyunlar: ilk set çocukça bulundu; 17 yetişkin seviyesi şablonun hepsi seçildi (30-90 sn, 2-3 tur, kaybetme + skor, tıkla-geç yok). Ders eşlemesi spec'te.
- Kodu Codex (GPT-6.3 Astra) yazar; her plan ve kod değişikliğini agy review eder (yedek Claude).
- UI vekil çıtası: fits:true ve puan ≥ 8.
- Çalışma geri bildirimle: her görevde DUR-BEKLE kontrol noktaları; ajan onay mesajı olmadan sonrakine geçmez.
- Final süresi yerel kalır; `PlanetId` donmuş kalır. W0 sözleşmesini Codex yazar (`w0-contracts`), agy review → main.
- W2 sırası dikey dilim: CP3'te Ch1 uçtan uca teslim edilebilir (gift, dojo, settings, e2e).
- Eski kararlar geçerli: arka uç yok, testnet, anahtar tarayıcıda, İngilizce, repo public, telifli karakter yok, köprü XLM'den başlar.

## Sıradaki
1. W0 inceleme düzeltmelerini orkestratör kontrol edip onaydan sonra main'e birleştirecek.
2. W1 + W2 paralel (Codex, ayrı worktree), kontrol noktası kontrol noktası.
3. W3 entegrasyon + GitHub Pages + README + teslim (Build Your Bridge 2026-12-21 02:59 UTC).

## Açık sorunlar
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
- 5199 portunu w1 worktree'nin dev sunucusu tutuyor; `npm run e2e` (reuseExistingServer) yanlış kodu test edebilir. W2 e2e geçici config ile 5181'de koşuldu.
- Testnet "trust" Soroban tablosunda test hesabından 0.0 sn kaydı var (ilk testnet koşusunda kazanma kancası). Kontrat adres başına en iyiyi tuttuğu için silinemez; demo öncesi yeni kontrat ya da bilinçli kabul.
- e2e gerçek 3D World ile yavaş (SwiftShader); adım beklemeleri 30 sn. `npm run e2e` 5199'daki başka worktree sunucusunu yeniden kullanabilir.
