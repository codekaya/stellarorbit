# STATE

## Şu an
- W1 CP1 onaylandı (Yusuf, “güzel olmuş”). Sivri tabanlı gözlemevi, ince başlık, sisli uzak adalar. 390/1440, typecheck, build ve 4 dünya testi geçti. W1, W0 dalı üzerine kurulu.
- W1 sıradaki onaylı iş CP2 Galaxy + Chapter. W0 main'e gelince .boot-title eşitleme yetkisi var (t8g).
- v2 tasarım: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`. Görevler: `docs/tasks/w0-contracts.md`, `docs/tasks/w1-world3d.md`, `docs/tasks/w2-lessons.md`.
- agy plan review (`docs/reviews/plan-v2-agy.md`, 17 bulgu) spec, plan, görevler ve AGENTS.md'ye uygulandı.
- İçerik: `docs/content/stellar-2026.md` (14 kart) + `docs/content/stellar-2026-timeline.md` (73 olay).
- T1 (`t1-chain`) main'de, testnet'te çalışıyor. `t2-game` görseli reddedildi; yalnız progress/sfx/tx/e2e mantığı taşınabilir.
- W0 CP1 hazır (`w0-contracts`). Ortak sözleşmeler, açılış iskeleti ve MockChain kalıcılığı doğrulandı. Tip kontrolü ve derleme geçti. 28 test geçti, 1 canlı test atlandı. Chromium'da 12 açılış ve MockChain yenileme kontrolü geçti.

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
1. W0 için orkestratör ana repodan agy incelemesini başlatacak. Onaydan sonra main'e birleştirilecek.
2. W1 + W2 paralel (Codex, ayrı worktree), kontrol noktası kontrol noktası.
3. W3 entegrasyon + GitHub Pages + README + teslim (Build Your Bridge 2026-12-21 02:59 UTC).

## Açık sorunlar
- Yusuf'un Passport'ta GitHub bağlantısı ve takımı yok (teslim için şart).
- Full Orbit çift teslim kuralı doğrulanmadı.
- İlk commit geçmişinde araştırma notları duruyor; geçmiş yeniden yazımı Yusuf'a soruldu.
