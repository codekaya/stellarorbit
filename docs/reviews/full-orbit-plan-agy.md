# Full Orbit Plan Review (agy)

Tarih: 2026-12-21
İncelenenler: `AGENTS.md`, `STATE.md`, `docs/game-standard.md`, `docs/tasks/g1-ch1-rework.md`, `docs/tasks/g2-ch2.md`, `docs/tasks/g3-ch3.md`, `docs/tasks/g4-ch4-final.md`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`, `docs/content/stellar-2026*.md` ve ilgili mevcut kaynak kod (`src/game/`, `src/lessons/`, `src/world/`, `tests/e2e/`).

## Özet Karar
Yön doğru: rehberli Seviye 1, seviye başına tek fikir, hata açıklaması ve canlı göstergeler Yusuf'un Ch1 geri bildirimini doğrudan hedef alıyor. Ancak **g2–g4 paralel başlamadan önce** çözülmesi gereken **4 kritik** ve **5 önemli** sorun var. Bunlar çözülmeden 4 dal açılırsa: Final ve Zaman Çizelgesi hiç bağlanamaz, `PLAYABLE` testleri ve derlemeyi kırar, ortak varyant/ders ayrımı yüzünden `g2`/`g4` kendi dallarında çöker, 4 dal ortak dosyalarda çakışır ve 29 Aralık takvimi Yusuf'un inceleme darboğazında sıkışır.

---

## Kritik Bulgular

### K1. Final, Zaman Çizelgesi ay ekranı ve Final yıldız hesabı çekirdek kodda yok — hiçbir görev bunların sahibi değil
- **Konum:** `src/game/main.ts:118-130`, `src/game/progress.ts:90-94`, `src/lessons/runner.ts:192-194`, `docs/tasks/g4-ch4-final.md:14-18`
- **Ne yanlış:**
  1. `src/game/main.ts:118-130` (`world.onPick`) içinde `target.kind === 'final'` hiç işlenmiyor. Galaksi haritasında Meridian Lisbon'a tıklandığında hiçbir şey olmuyor.
  2. `src/game/main.ts:122` hâlâ `if (target.kind === 'month') note('Stories for each month are coming soon.');` döndürüyor. Mevcut kod tabanında ay olay kartlarını listeleyen ve açan bir Zaman Çizelgesi DOM ekranı yok (yalnızca 3D halka `src/world/timeline.ts` var); `g4-ch4-final.md:14,18` ise ekran zaten varmış da yalnız veri bağlanacakmış gibi yazılmış.
  3. `src/game/progress.ts:90-94` (`starsFor`) her ders için `1 + quizFirstTry + (score >= goodScore)` hesaplıyor. Spec'in (`2026-12-20-stellar-orbit-v2-design.md:97,421`) Final için istediği "puana/doğruluk oranına göre yıldız (≥%80 → 3, ≥%60 → 2, bitirme → 1; kapanış quiz'i yıldızı değiştirmez)" kuralı kodda yok; `src/lessons/runner.ts:194` de yıldız açıklamasını eski formüle göre sabit metinle yazıyor.
- **Neden önemli:** `g4` görevini bitirse bile Meridian Lisbon haritadan açılamaz, Final yıldızları spec'e aykırı hesaplanır ve Zaman Çizelgesi'nde aylara tıklayınca "coming soon" uyarısı görünür. Üstelik `main.ts`, `progress.ts` ve `runner.ts` hiçbir görevin dokunulacaklar listesinde değil.
- **Nasıl düzelir:** Orkestratör (veya açık onaylı kapsam genişletmesiyle `g4`) şu üç parçayı üstlenmeli: (a) `src/game/main.ts` içinde `target.kind === 'final'` yönlendirmesi ve kilitli mesajı, (b) ay kartlarını (`Reportedly` rozeti, kaynak bağlantıları, `progress.read` kaydı ve kilitli kartta "Unlocks in \<title\>" ile) gösteren yeni bir `src/game/timeline.ts` ekranı + `main.ts` bağlantısı, (c) `progress.ts:starsFor` ve `runner.ts`'te `lesson.id === 'final'` özel dalı.

### K2. `PLAYABLE` (`src/game/chapters.ts:186`) görev dağılımı derlemeyi, birim testini, `g4` Final erişimini ve birleştirmeyi kırıyor
- **Konum:** `src/game/chapters.ts:186-205`, `src/game/chapters.test.ts:69-77`, `src/world/labels.ts:5-7`, `docs/tasks/g2-ch2.md:14`, `docs/tasks/g3-ch3.md:15`, `docs/tasks/g4-ch4-final.md:16`
- **Ne yanlış:**
  1. `g2`, `g3` ve `g4` aynı tek satırı (`export const PLAYABLE: readonly ChapterId[] = ['ch1'];`) değiştirmekle görevli → garanti 3 yönlü merge çakışması.
  2. `g4-ch4-final.md:16` *"Add `'ch4'` and the Final to `PLAYABLE`"* diyor; ancak `PLAYABLE` tipi `readonly ChapterId[]`, `'final'` bu tipe uymadığı için TypeScript derlemesi başarısız olur.
  3. `src/game/chapters.ts:199` ve `src/world/labels.ts:7`, Final'ın açılmasını tüm 4 bölümün (`ch1..ch4`) `PLAYABLE` olmasına bağlıyor. Yani `g4` kendi dalında `['ch1', 'ch4']` yapsa bile Final hâlâ `locked` + `Coming soon` kalır ve `#/lesson/final` akışı kendi dalında e2e ile test edilemez.
  4. `src/game/chapters.test.ts:69` birebir `expect(PLAYABLE).toEqual(['ch1'])` doğruluyor. `g2`/`g3`/`g4` bu satırı değiştirdiği an `npm test` kırılır; test dosyası ise kapsamlarında yok.
- **Neden önemli:** Her üç dalda kabul komutu (`npm run typecheck && npm test`) ya doğrudan kırılır ya da `g4` Final'ı haritadan test edemez; birleştirmede de gereksiz çakışma çıkar.
- **Nasıl düzelir:** `PLAYABLE` ve `chapters.test.ts` güncellemesini `g2..g4`'ten çıkarıp orkestratörün birleştirme adımına alın — veya `playable(id)` fonksiyonunu o bölümün derslerinin `lessons` içinde tanımlı olmasına göre dinamik yapıp `chapters.test.ts`'i buna uyarlayın. Final'ın `?unlock=all` veya `lessons.final` varlığıyla `g4` dalında açılabilmesini sağlayın.

### K3. Varyant kodu (`g1`/`g3`) ile ders içeriği (`g2`/`g4`) ayrımı, paralel dallarda çökme ve sessiz sözleşme uyumsuzluğu üretiyor
- **Konum:** `docs/tasks/g1-ch1-rework.md:16`, `docs/tasks/g2-ch2.md:13,20`, `docs/tasks/g3-ch3.md:11`, `docs/tasks/g4-ch4-final.md:13-15,22`, `docs/game-standard.md:17`, `src/lessons/minigames/gumruk.ts:15`, `src/lessons/minigames/donen-yol.ts:25`, `src/lessons/minigames/yeter-cogunluk.ts:17`
- **Ne yanlış:**
  1. `g2` (`c2-stablecoins`, `c2-wallets`) ve `g4` (`c4-consensus`, `c4-upgrades`) derslerini yazıyor ama oyun kodları `g1` ve `g3` dallarında. `main`'deki `gumruk.ts:15`, `donen-yol.ts:25`, `yeter-cogunluk.ts:17` `variant !== 'base'` görünce doğrudan hata fırlatıyor; `zaman-cizelgesi` ise hiç kayıtlı değil. Sonuç: `g2` ve `g4` kendi dallarında tam bölüm e2e koşturamaz, ekran görüntüsü alamaz; Yusuf'un önizleme portlarında (8451/8453) o derslere tıklandığında uygulama çöker.
  2. `docs/game-standard.md:17`, `Minigame.rounds` değerinin ders içeriğinde gerçek seviye sayısına eşit olmasını ve modülde doğrulanmasını zorunlu kılıyor. Ayrı dallarda çalışan ajanlar aynı ders için farklı `rounds` (5 vs 6), `goodScore` veya `params` seçerse her iki dal kendi testinden geçer ama birleştirme sonrası çalışma zamanında çöker.
  3. `g4-ch4-final.md:14-15`: `g4` dalında Ch2 ve Ch3 dersleri henüz yokken *"every id in exactly one lesson's `timelineEventIds`"* bütünlük testi 30+ olay için mutlaka düşer; `final-patron` da soruları `lessons.ts`'ten dinamik okursa Ch2 ve Ch3 sorularını bulamaz.
- **Neden önemli:** Paralel dallar kendi kabul testlerini geçemez ve birleştirmede beklenmedik çalışma zamanı çökmeleri çıkar.
- **Nasıl düzelir:**
  - En temiz çözüm (aynı zamanda `g1`'in aşırı yükünü de dengeler): `g1` yalnız 7 Ch1 oyununu yapsın; taban şablonlar `main`'e (veya `g2`/`g4`'e) alındıktan sonra `gumruk · stablecoins` ve `donen-yol · wallets` kodunu `g2`, `yeter-cogunluk · speed` kodunu `g4` yazsın. Varyant sahipleri değiştirilmeyecekse bile başlamadan önce bu 4 dersin kesin `(id, variant, rounds, goodScore, params)` sözleşmesi ortak bir belgede dondurulmalı ve tam bölüm e2e'si birleştirme sonrasına ayrılmalıdır.
  - `final-patron` soru bankasını kendi veri modülünde tutsun (bölüm/ders ID'siyle etiketli, `docs/content/` kaynaklı); 73 olayın 26 derse tam eşleşme testi entegrasyonda çalışsın (`g4` kendi dalında 73 olayın biçimini + Ch4/Final kapsamasını doğrulasın).

### K4. `docs/game-standard.md` ortak öğretim bileşenlerini (`coach.ts`/`frame.ts`) varsayıyor ama kodda bunlar yok; ayrıca iki kural oyun keyfini ve öğreticiliği baltalıyor
- **Konum:** `docs/game-standard.md:7-13`, `src/lessons/minigames/coach.ts:1-91`, `src/lessons/minigames/coach.css:1-124`, `src/lessons/minigames/frame.ts:1-36`
- **Ne yanlış:**
  1. **Olmayan ortak arayüz bileşenleri (`game-standard.md:13`):** Kural 7, nesneye sabitlenen altyazı (highlight + caption) ve seviye sonu "What you learned" şeridinin `coach.ts`/`coach.css`/`frame.ts` krem panelini yeniden kullanmasını istiyor. Oysa `coach.ts`'te yalnızca `howTo()` modalı ve `.station` üstünde koyu `#33475b` tek satırlık `Coach` hapı var; nesneye sabitlenen krem altyazı, vurgu halkası ve öğrenme şeridi **henüz yok**. `g2..g4` başlamadan bunlar ortaklaşmazsa ya 4 dal `coach.ts`/`coach.css`'te çakışır ya da 17 oyunda 4 farklı ve 390 px'te taşan uygulama çıkar.
  2. **0 canda Seviye 1'e dönme cezası (`game-standard.md:9-10`):** 30-60 sn'lik 3 turlu oyunda başa dönmek tolere edilebilirdi. 5-6 seviyeli, 3-5 dakikalık ve Seviye 1'i **kaybedilemeyen rehberli öğretici** olan oyunda Seviye 5 veya 6 ustalık aşamasında 3 can bitince Seviye 1 öğreticisine geri atmak oyuncuyu cezalandırır, eğlenceyi öldürür.
  3. **"En fazla 3 sn" öğrenme şeridi (`game-standard.md:11`):** *"At most 3 s or a Continue button"* ifadesi belirsiz; ajanlar eski `wait(signal, 1100)` kalıbıyla 3 saniyede kendi kapanan şerit yaparsa oyuncu Stellar fikrini + 2026 bilgisini (20-30 kelime) okuyamadan kaybolur — Yusuf'un "öğretmeden bitti" şikayeti aynen tekrarlanır.
- **Neden önemli:** Standart tüm Full Orbit yenilemesinin çekirdeği; bu üç açık düzeltilmezse 26 oyunun tamamına yayılır.
- **Nasıl düzelir:**
  - `rezerv-butce` örneği onaylanırken ortak `caption/spotlight` (hedefe hizalı + 390 px kenar korumalı) ve `learnedStrip` bileşenlerini `coach.ts`/`coach.css`/`frame.ts` içinde tamamlayıp `main`'e birleştirin; `g2..g4` bu commit'ten başlasın.
  - Kural 3'ü güncelleyin: 3 can bitince Seviye 1 rehberine değil, ya mevcut seviyeye (puan/seri sıfırlanarak) ya da Seviye 2'ye dönülsün.
  - Kural 5'i netleştirin: "What you learned" şeridi otomatik 3 sn'de kapanmasın; her zaman `Continue` (Enter/Space/dokunma) ile geçilsin.

---

## Önemli Bulgular

### Ö1. Standart "eğitim metni"ni güvenceye alıyor ama `donen-yol`'u eğlenceli yapan oyun hissini ve şablon sınırlarını tanımlamıyor
- **Konum:** `docs/game-standard.md:3-15`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:337-425`
- **Ne yanlış:**
  - Yusuf'un `donen-yol`'u sevmesinin ana nedeni **anında görsel neden-sonuç** (halkayı çevirince altın yol parça parça yanıyor; metin okumadan ilerlediğini görüyorsun). Standart ise ağırlıklı olarak 90 karakterlik altyazı ve şerit kuralı koyuyor; **doğrudan etkileşim, hamle öncesi canlı görsel önizleme ve nesne üstü anlık geri bildirim** ölçütü yok. Bu olmadan `gumruk`, `kontrol-paneli`, `zaman-cizelgesi` gibi sınıflandırma oyunlarını 5-6 seviyeye uzatmak onları bulmaca yerine uzun bir bilgi kartı testine çevirir.
  - Bazı şablonlar 5-6 seviye ("seviye başına bir yeni fikir") kalıbına doğal uymuyor: `zaman-cizelgesi` toplamda yalnız **6 olay kartına** sahip (P25–P30 veya 6 plumbing olayı) — 6 kartla 5-6 ayrı fikir seviyesi yapay tekrara düşer. `final-patron` ise spec'te 3 perde (3+4+5 = 12 soru) olarak tanımlı.
  - **Üst üste binen metin katmanları ve toplam süre:** Her derste 4-5 ekran diyalog → 3 panelli `How to play` modalı → rehberli Seviye 1 → öğrenme şeridi → Seviye 2-6 → kanıt kartı → quiz var. 26 ders × 3-5 dk = **~2 saat** (spec hedefi 40-50 dk idi). Rehberli Seviye 1 zaten oynarken öğretirken hemen önüne tam ekran `How to play` modalı koymak başlangıç sürtünmesi yaratıyor (üstelik 18 yeni izometrik SVG diorama maliyeti doğuruyor).
- **Neden önemli:** Ajanlar standarda harfiyen uyup metin ağırlıklı, sıkıcı ve hantal seviyeler üretebilir.
- **Nasıl düzelir:**
  - Standarda "Oyun hissi" kuralı ekleyin: her etkileşim sahnede anlık görsel tepki vermeli, riskli hamleler başarısızlıktan önce göstergede canlı önizlenmeli, aynı mekanik yalnız metin değiştirerek tekrarlanmamalı.
  - `zaman-cizelgesi` (3-4 aşama) ve `final-patron` (3 perde) için 5-6 seviye kuralına açık istisna tanımlayın.
  - `How to play` modalı kalacaksa yeni Ch2–Ch4 oyunlarında ağır el yapımı izometrik SVG diorama zorunluluğu yerine hafif, yeniden kullanılabilir şematik görsellerle hızlı çözüm belirleyin (veya modalı isteğe bağlı `?` yardımına alın).

### Ö2. Ortak dosyalarda 4 dallı çakışma (`lessons.ts`, `how-steps.ts`, `minigames/index.ts`) ve `how-steps.ts`'in varyantları desteklememesi
- **Konum:** `src/lessons/content/lessons.ts:1-217`, `src/lessons/minigames/how-steps.ts:1-224`, `src/lessons/minigames/index.ts:1-15`, `docs/tasks/g1-ch1-rework.md:18`, `g2-ch2.md:16`, `g3-ch3.md:17`, `g4-ch4-final.md:18`
- **Ne yanlış:**
  - Dört ajanın hepsi aynı `src/lessons/content/lessons.ts` ve `src/lessons/minigames/how-steps.ts` dosyalarına yazıyor.
  - `how-steps.ts:216-224` içindeki `howSteps` yalnızca `MinigameId` anahtarlı; oysa 8 şablonun tamamen farklı mekanikli varyantları var (`gumruk · stablecoins`, `donen-yol · wallets`, `yeter-cogunluk · speed`, `kasa-yarisi · send-home`, `kontrol-paneli · merchant-fees`, `havuz · stable-pool`, `saldiri · year-2026`, `robot-dukkan · delegation`, `zaman-cizelgesi · plumbing`). Ayrıca `how-steps.ts:7-14` Ch1 şeftali/mercan paletini sabit kodluyor.
- **Neden önemli:** Birleştirmede 4 yönlü çakışma çıkar ve varyantlar yanlış (taban oyunun) "How to play" ekranını gösterir.
- **Nasıl düzelir:** `g2..g4` başlamadan `main`'de tek bir hazırlık commit'i yapın: `src/lessons/content/` altını `ch1.ts`, `ch2.ts`, `ch3.ts`, `ch4.ts`, `final.ts` diye bölüp `lessons.ts`'te birleştirin (her ajan yalnız kendi bölüm dosyasına dokunur); `howSteps`'i `${id}:${variant}` (fallback `${id}`) destekleyecek şekilde bölüm dosyalarına ayırın.

### Ö3. Bölüm 1 zincir aksiyonları, mevcut e2e regresyon testleri ve Playwright port çakışması risk altında
- **Konum:** `src/lessons/minigames/kur-koprusu.ts:421,429`, `src/lessons/minigames/yeter-cogunluk.ts:22,43`, `src/lessons/proof.ts:56`, `src/lessons/minigames/gumruk.ts:15,32`, `tests/e2e/review-fixes.spec.ts:23-89`, `playwright.config.ts:13`
- **Ne yanlış:**
  1. `kur-koprusu.ts:421,429` son turu sabit `index === 2` ile yakalıyor. 5-6 seviyeye çıkıldığında `finalQuote` son seviyede (`levels.length - 1`) alınmazsa veya son seviye canlı `quotePaths('XLM', 'USDC', '10')` yerine kaymalı yapay tutar döndürürse `actions.ts:14-29` (`pathPay`) testnet'te kırılır.
  2. `yeter-cogunluk.ts:22,43` her açılışta `new LedgerFeed(...)` başlatıp `ledgers` döndürüyor. `c4-consensus` (`yeter-cogunluk · speed`) varyantı bunu kapatmazsa `src/lessons/proof.ts:56` (`else if (ledgers.length)`) Ch4 dersinin kanıt kartını "Fact card" yerine "Testnet · Ledgers" kartına çevirir.
  3. `gumruk · stablecoins` varyantı `chain.trustOptions()` çağırmamalı (Ch2 zincirsiz).
  4. `tests/e2e/review-fixes.spec.ts:23-89` doğrudan Ch1 Seviye 1 seçicilerine (`[data-tower="0"] .body`, `.readout .left`, `.rotate`, `.switch`) tıklıyor; Seviye 1 rehberli yapıldığında bu testler kırılabilir ve dosya `g1`'in kapsam listesinde yok.
  5. `playwright.config.ts:13` (`reuseExistingServer: true`, sabit port `5199`): 4 ajan paralel çalışırken veya `vite preview` (port 4173) üstünde e2e koştururken port çakışması ya da yanlış worktree sunucusuna karşı yeşil test alma riski var (`STATE.md:29`).
- **Neden önemli:** Testnet zincir akışları veya üretim CSS'i doğrulaması sessizce bozulabilir.
- **Nasıl düzelir:** Bu üç zincir korumasını ve `review-fixes.spec.ts` + `onWinHook`/`goodScore` kalibrasyonunu `g1-ch1-rework.md`'ye ekleyin. `playwright.config.ts`'e `PLAYWRIGHT_BASE_URL` (ve/veya `PLAYWRIGHT_PORT`) ortam değişkeni desteği ekleyip her ajanın kendi portuna ve `vite preview` örneğine güvenli e2e koşmasını sağlayın.

### Ö4. 2026-12-29 20:00 UTC yapılabilirlik riski: 26 oyun + tek tek Yusuf onayı + dengesiz `g1` yükü + ~290 ekran görüntüsü
- **Konum:** `STATE.md:20-27`, `docs/tasks/g1-ch1-rework.md:7-22`, `g2-ch2.md:8-20`, `g3-ch3.md:9-21`, `g4-ch4-final.md:9-22`
- **Ne yanlış:**
  - Kalan süre **8,5 gün** (21 Aralık → 29 Aralık 20:00 UTC). Toplam iş yükü: **26 oyun uygulaması** (~135–150 seviye), 19 yeni ders içeriği, 18 yeni `how-steps` girişi, 73 olay + eksik Zaman Çizelgesi ekranı, Final kablolaması, birim + gerçek girdi e2e + preview e2e, agy review, vekil (≥8), canlı QA, yeni demo video ve DoraHacks teslimi.
  - **Dengesiz dağılım:** `g1` **10 oyun** (artı `g2`/`g4`'ü bloklayan 3 varyant) taşırken `g2` yalnız **4 oyun** taşıyor (`g3`: 7 oyun, `g4`: 5 oyun + 73 olay + Zaman Çizelgesi + Final).
  - **İnsan darboğazı (`STATE.md:23`):** *"her oyun Yusuf'a gösterilir"*. 26 oyun × 3-5 dk = yalnızca tek tur oynama **1,5–2,5 saat**; geri bildirim turlarıyla birlikte son günleri kolayca yutar.
  - **Ekran görüntüsü maliyeti (`g1..g4` Kabul):** *"screenshots of every level at 390 and 1440"* ≈ **~290 Playwright görüntüsü** (SwiftShader 3D yavaşlığıyla ajan başına saatler sürer).
  - **Doğrulanmamış kural (`STATE.md:27`):** *"Full Orbit çift teslim kuralı doğrulanmadı."*
- **Neden önemli:** Mevcut dağılım ve "her seviye ekran görüntüsü" koşuluyla birleştirme, review ve canlı QA son 24 saate sıkışır.
- **Nasıl düzelir:** **Yapılabilir, ama şu 5 ayar şart:**
  1. Bugün ilk iş DoraHacks Full Orbit çift teslim kuralını doğrulayın.
  2. Varyantları K3'teki gibi dağıtarak yükü eşitleyin (`g1`: 7, `g2`: 6, `g3`: 6, `g4`: 6 + Timeline/Final).
  3. 21-22 Aralık: örnek oyun + ortak altyapı (`coach.ts`, `lessons.ts` bölme, `main.ts`/`progress.ts`, `playwright.config.ts`); 23-26 Aralık: 4 ajan paralel; **27 Aralık akşamı kod dondurma**; 28 Aralık: birleştirme + agy review + vekil + canlı QA; 29 Aralık: video + teslim.
  4. Ekran görüntüsü şartını "her seviye" yerine oyun başına **3 temsili durum** (Seviye 1 rehberli, ileri seviye, hata veya öğrenme şeridi) × 390/1440'a indirin.
  5. Spec'teki "passkey onboarding" ve "Ch2-Ch4 zincir aksiyonları"nın bu teslim kapsamı dışında bırakıldığını `STATE.md`'ye açıkça not düşün.

### Ö5. İçerik kuralı riskleri ve `g1-ch1-rework.md:9`'da gerçek olgusal çelişki
- **Konum:** `docs/tasks/g1-ch1-rework.md:9,16`, `docs/tasks/g2-ch2.md:4,9-13`, `docs/game-standard.md:8`, `docs/content/stellar-2026.md:5,148,174-175`, `src/lessons/content/lessons.ts:23`
- **Ne yanlış:**
  1. **Gerçek olgusal hata (`g1-ch1-rework.md:9`):** *"base reserve 1 XLM"* yazıyor. Oysa `docs/content/stellar-2026.md:148` ve `src/lessons/content/lessons.ts:23`'te belirtildiği gibi **1 base reserve = 0.5 XLM**'dir; hesabın minimum bakiyesi **2 base reserve = 1 XLM**'dir. Seviye 1 altyazısına "base reserve 1 XLM" girerse hem protokolle hem `c1-keys` quiz'iyle çelişir. Ayrıca Seviye 5'teki `0.05 XLM` surge fee'nin açıkça *"example number"* olarak işaretlenmesi gerekir.
  2. **`g1-ch1-rework.md:16`'da varyant içerik yasakları eksik:** `g1`, `c4-consensus` (`yeter-cogunluk · speed`) ve `c2-stablecoins` (`gumruk · stablecoins`) oyunlarının öğretici metinlerini yazacak; ancak *"Adapter 5 sn ledger'a neden olmadı; Thruput yalnız FutureNet"* uyarısı yalnız `g4`'te var. Adı `speed` olan varyantta LLM'in bu hatayı yapma ihtimali çok yüksek. Aynı şekilde `gumruk · stablecoins` için *"YLDS reportedly; içerik dışından rezerv/teminat iddiası yok"* kuralı da `g1`'de yazmıyor.
  3. **`g2-ch2.md:4`'te Ch2 içerik kuralları hiç yok:** `g3` ve `g4`'ün aksine `g2`'de hiçbir içerik uyarısı yok. Özellikle `kasa-yarisi · send-home` için *"banka şeridinde uydurma süre/ücret sayısı yok, yalnız adımlar (hops)"* kuralı, `game-standard.md` Kural 6 ("her önemli sayı ekranda gösterilir") ile çakışmaya çok açık; ajan banka şeridine uydurma `$25 / 3 gün` koyabilir. Ayrıca USBDC'nin *yalnız dahili pilot* olduğu, CHFD'de *"SDF reports"*, Bermuda'nın *plan* olduğu (lansman tarihi yok) ve YLDS / USDe / Accra (Chipper, Onafriq) / UNDP / Marshall Islands USDM1 için *"reportedly"* zorunluluğu `g2-ch2.md`'de belirtilmemiş.
  4. **Atıf ve "yaklaşık" kuralı (`docs/content/stellar-2026.md:5`):** `docs/game-standard.md:8` (Kural 2) yalnız secondary olaylarda *"reportedly"* yazılmasını söylüyor; rakamlarda *"about"* + kaynak atfı (*"SDF says…"*), Chainlink CCIP'nin canlı olmaması, Securitize'ın plan olması ve Bell (P30)'in normal Ed25519 işlemleri kuantum-güvenli yapmadığı kuralları standarda/ilgili görevlere özetlenmemiş.
- **Neden önemli:** Hackathon jürisi doğrudan Stellar / SDF ekibinden; tek bir protokol hatası veya uydurma istatistik oyunun eğitici güvenilirliğini kırar.
- **Nasıl düzelir:** `g1-ch1-rework.md:9`'u *"account minimum 1 XLM (2 base reserves of 0.5 XLM)"* diye düzeltin; `g2-ch2.md`'ye Ch2 içerik korkuluklarını, `g1-ch1-rework.md`'ye (varyantlar onda kalırsa) `c4-consensus`/`c2-stablecoins` korkuluklarını ve `docs/game-standard.md` Kural 2'ye *"amounts use 'about' + who reported them ('SDF says…'); never invent bank wire fees/times"* satırını ekleyin.

---

## Küçük Notlar (en fazla 3)

1. **Sabit `3` tur sayısı ve "Round" etiketi (`src/lessons/minigames/frame.ts:27`, `donen-yol.ts:60`, `gumruk.ts:35`):** `donen-yol.ts:60` ve `gumruk.ts:35` HUD'da toplam turu sabit `3` yazıyor (`game.rounds` / `levels.length` olmalı); standart "Level" terminolojisine geçtiği için `frame.ts:27`'deki `Round ${round} / ${rounds}` metni `Level ${round} / ${rounds}` ile uyumlu hale getirilebilir.
2. **`fake-world.ts` bağımlılığı (`src/game/fake-world.ts:5,47`):** `fake-world.ts`, `path.ts`'ten `rounds` dışa aktarımını ve `island(rounds[0])` imzasını kullanıyor; `g1` `donen-yol`'u 5 seviyeye çıkarırken bu dışa aktarımı bozmamalı.
3. **Sabit "Chapter 1 is open now" mesajı (`src/game/main.ts:121`):** Ara aşamalarda (Ch2 veya Ch3 açılıp diğerleri kapalıyken) kilitli bölüme tıklanınca hâlâ yalnız Chapter 1 açıkmış gibi mesaj gösterir; `Coming soon.` olarak sadeleştirilebilir.
