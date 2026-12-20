# STATE

## Şu an
- W1 CP2 Yusuf onayladı; CP2 düzeltmeleri + agy review düzeltmeleri + CP3 (ders yakınlaşması, zaman tüneli, hediye, kutlama, fallback) hazır, Yusuf onayı bekliyor. Testler ve build geçti; vekil: ders ekranı 8 geçti, zaman tüneli 3 turda 7'de kaldı. Ayrıntı `docs/tasks/w1-world3d.md` Durum.
- v2 tasarım: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`. Görevler: `docs/tasks/w0-contracts.md`, `docs/tasks/w1-world3d.md`, `docs/tasks/w2-lessons.md`.
- agy plan review (`docs/reviews/plan-v2-agy.md`, 17 bulgu) spec, plan, görevler ve AGENTS.md'ye uygulandı.
- İçerik: `docs/content/stellar-2026.md` (14 kart) + `docs/content/stellar-2026-timeline.md` (73 olay).
- T1 (`t1-chain`) main'de, testnet'te çalışıyor. `t2-game` görseli reddedildi; yalnız progress/sfx/tx/e2e mantığı taşınabilir.
- W2 tamam: Ch1'in yedi oyunu (w2-lessons + w2b-games), Gift, Dojo, Settings, ses, Ch1 e2e.
- W3 entegrasyonu `w3-integrate`'te hazır, orkestratör kontrolü bekliyor: W2 (w2-lessons + w2b-games) ve W1 (w1-world3d, zaman tüneli düzeltmesi 4409de2 dahil) birleşti; oyun gerçek World (createWorld) ile çalışıyor, FakeWorld yalnız testte (`?chain=mock&test=1&world=fake`); testnet varsayılan; başlık Stellar Atlas.
- `chapters.ts`'te `PLAYABLE=['ch1']` (orkestratör onayı): Bölüm 2-4 ve Final "Coming soon" kilitli; `?unlock=all` oynanabilir bölümlerin tüm derslerini açar. Bölüm 2 eklenince PLAYABLE'a tek satır.
- agy Bölüm 1 oyun review'u (2 kritik, 6 önemli, 3 küçük) düzeltildi, her biri test ile (`src/lessons/actions.test.ts`, `tests/e2e/review-fixes.spec.ts`, bottle testi).
- Testnet'te Bölüm 1 390 ve 1440'ta uçtan uca koşuldu (dev sunucuda `?test=1` kazanma kancasıyla; oyunlar mock'ta elle/otomasyonla oynandı): 5 gerçek tx + hediye açma Horizon'da doğrulandı, konsol hatası yok.
- Liderlik tablosu yeni testnet kontratında: `CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT` (config.ts + `docs/chain.md`). Test kazanma kancası yalnız `chain=mock`'ta; kancalı kazanımlar ve < 3000 ms süreler tabloya ve submitScore'a gitmez.
- How to play: Ch1'in 7 oyunu ortak `src/lessons/minigames/how-steps.ts` kullanıyor (dünya parçalarından izometrik dioramalar, adım başına tek kısa satır); vekil tur 2 düzeltmeleri uygulandı (tek satır etiketler, etiketli 'min' çizgisi, vurgulu düşen öğe, daha hafif perde).
- Share on X: yıldız ekranında ve hediye kanıt kartında (yalnız oyun URL'si; anahtar/hediye linki asla). OG/Twitter meta `index.html`'de (onaylı) + `public/og.png` 1200x630.
- Vekil tur 3 (c1-lumens): `20261220-2303-stellarorbit-r3`, fits:false, puan 7; ölçü ihlalleri dersin arkasındaki World harita etiketlerindeydi. Vekil kapandı, yeni tur yok (t8g kararı).
- Son düzeltmeler hazır ve push'landı: ders, Dojo, Settings ve hediye açıkken World etiketleri gizli, `#world` inert + aria-hidden; mobilde How to play başlığın altından başlıyor.
- agy W3 birleştirme review'u (ana repoda `docs/reviews/w3-agy.md`; 1 kritik, 3 önemli, 3 küçük) tamamen düzeltildi, e2e testleriyle: Play sıçraması, giftLanding pause/still, dersler arası focusLesson sisi, world inert, hediye eylemleri sarma, mock hediye X metni, puansız contracts kanıtı, Play again gözlemcisi.
- Canlı QA turu (https://codekaya.github.io/stellarorbit/) yapıldı; 5 düzeltme `w3-integrate`'te push'landı: Settings kartı title.css'teki genel `.settings` kuralı yüzünden dardı (yalnız prod); küçük harita etiketi dokununca büyüyüp parmaktan kayıyordu, artık yalnız klavye odağında büyüyor; dikey galakside Dojo/Settings için şerit, bölüm etiketleri kendi yarısında (küçük telefonda Timeline Meridian'ın yanında); satır içi SVG favicon (/favicon.ico 404 bitti); e2e tohumları kullanılmadan önce yeniden yükleniyor.
- Kapılar: typecheck 0, 124 vitest, build, e2e dev 70 geçti/2 atlandı, prod preview 36 geçti/2 atlandı.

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
1. Orkestratör t8g `w3-integrate`'i main'e birleştirip Pages'i yeniden yayınlar; Yusuf'un kendi hata listesi bekleniyor.
2. README + teslim (Build Your Bridge 2026-12-21 02:59 UTC).

## Açık sorunlar
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
- Canlı sitede gerçek testnet tx yolu bu turda uçtan uca yeniden koşulmadı.
- `npm run e2e` (reuseExistingServer) 5199'daki başka worktree sunucusunu test edebilir; e2e gerçek 3D World ile yavaş (SwiftShader, adım beklemesi 30 sn).
