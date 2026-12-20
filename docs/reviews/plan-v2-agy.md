# Stellar Orbit v2 Plan Review (agy)

İncelenen belgeler: `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`, `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`, `docs/tasks/w1-world3d.md`, `docs/tasks/w2-lessons.md`, `AGENTS.md`, `docs/content/stellar-2026-timeline.md`, `docs/content/stellar-2026.md`, `src/chain/types.ts`, `src/chain/stellar.ts`, `src/chain/mock.ts`, `src/chain/config.ts`, `scripts/setup-testnet.ts`, `brain/profile/design-taste.md` (`## Çıta`) ve `brain/references/design/2026-12-20-stellarorbit/` (üç referans görsel dahil).

## Kısa Özet
- **Özet sayı:** 5 kritik, 9 önemli, 3 küçük (toplam 17 bulgu).
- **Paralel çalışabilirlik:** W1 (`src/world/**`) ve W2 (`src/game/**`, `src/lessons/**`) dosya sınırları temiz ayrılmış; aşağıdaki W0 sözleşme eksikleri (stub dosyalar, `LESSON_META` İngilizce başlıkları, `World` ek metotları ve `MockChain` reload durumu) kapatıldıktan sonra güvenle paralel yürüyebilir.
- **İçerik eşleme doğrulaması (olumlu):** 73 zaman çizelgesi olayı `stellar-2026-timeline.md` ile bire bir uyuşuyor ve 26 derse eksiksiz, tekrarsız dağıtılmış (73/73). Temel tarihler, rakamlar, Yardstick/Şubat ayrımı, Adapter/5 sn ayrımı ve Reflector'un çıkarılması kaynaklarla tutarlı.

---

## Kritik Bulgular (5)

### K1. `LESSON_META` tablosunda İngilizce ders başlıkları yok; `title` sütununda Türkçe mini oyun slug'ları duruyor
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:248-276` (ayrıca `:121`, `:194`, `docs/tasks/w2-lessons.md:33`)
- **Ne yanlış:** `LESSON_META` tablosunun `title` sütununda 25 ders için İngilizce ders başlığı yerine `` `donen-yol` ``, `` `rezerv-butce` ``, `` `gumruk · stablecoins` `` gibi Türkçe mini oyun şablon adları yazılmış (yalnız `final` için `Meridian Lisbon festival` var).
- **Neden önemli:** `LESSON_META[id].title` doğrudan W1'in 3D ada etiketlerinde (`spec:234`), W2'nin ders başlıklarında (`spec:121`), Timeline kilitli kartlarında (`"Unlocks in <lesson title>"`, `spec:57`) ve içerik bütünlüğü testinde (`w2-lessons.md:33`) kullanılıyor. W0 tabloyu birebir kopyalarsa İngilizce oyunun 3D adalarında ve kartlarında Türkçe slug'lar görünür; W0 kafadan başlık yazarsa spec ile sapma oluşur.
- **Nasıl düzelir:** W0 commit'inden önce `spec:250-276` tablosundaki `title` sütununu 25 kısa, okunaklı İngilizce ders başlığıyla (ör. `Two Keys`, `Lumens & Fees`, `Ledgers & Consensus`, `Trustlines`, `Exchange Bridges`, `Gift Links`, `Smart Contracts`...) doldurun.

### K2. W0 sözleşmesinde `src/main.ts` olmayan modülleri import ediyor; `typecheck` ve `build` kırılır
- **Konum:** `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md:40`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:237` (ayrıca `vite.config.ts:4`)
- **Ne yanlış:** W0 `src/main.ts` içinde `?world=demo` için `import('./world/demo')`, aksi halde `import('./game/main')` yazıyor ve `npm run typecheck && npm test && npm run build` geçmesini bekliyor. Ancak W0 bu iki hedef dosyayı oluşturmuyor (`src/world/demo.ts` W1'de, `src/game/main.ts` W2'de yazılacak).
- **Neden önemli:** W0'da `tsc --noEmit` ve `vite build` anında "Cannot find module" ile başarısız olur; aynı şekilde W1 worktree'sinde `src/game/main.ts`, W2 worktree'sinde `src/world/demo.ts` bulunmadığı için her iki paralel dalın da build'i kırılır. Ayrıca `vite.config.ts` `base: '/stellarorbit/'` kullandığı için `playwright.config.ts` `baseURL`'i `/stellarorbit/` olmadan ayarlarsa testler 404 alır.
- **Nasıl düzelir:** W0 commit'ine `src/world/demo.ts` ve `src/game/main.ts` için en küçük stub dosyalarını (`export {};`) ekleyin (W1 birini, W2 diğerini değiştirir; W3 birleştirmede çakışma olmaz). `playwright.config.ts` içinde `baseURL: 'http://localhost:5199/stellarorbit/'` ve `webServer.url: 'http://localhost:5199/stellarorbit/'` olarak sabitleyin.

### K3. `MockChain` bakiye ve trustline durumunu sayfa yenilemede kaybediyor; W2'nin reload e2e testi ve mock akışı kırılır
- **Konum:** `docs/tasks/w2-lessons.md:27`, `:34`, `src/chain/mock.ts:41`, `:52-55`, `:139`, `:174`, `:185`, `:195`
- **Ne yanlış:** `MockChain` yalnızca `so.secret`'ı `localStorage`'a yazar; `bal`, `trusted`, `fundTx` ve `claimedGifts` yalnız bellekte tutulur. W2 görevinde `src/chain/**` dokunulmaz ilan edilmiş, aynı zamanda `?chain=mock&test=1` üzerinde tüm Ch1 dersleri, `#gift=` (claimed + already-claimed) ve ders ortasında sayfa yenileyip kaldığı adımdan devam etme (reload mid-lesson) e2e kabul ölçütü olarak istenmiş.
- **Neden önemli:** `?chain=mock` modunda `c1-lumens` sonrası sayfa yenilendiğinde `MockChain` sıfır XLM ve boş trustline ile başlar; `c1-assets` (`addTrustline`), `c1-dex` (`pathPay`) ve `c1-gifts` (`createGift`) `insufficient`/`no_path` hatası verir. Benzer şekilde sayfa yenilendikten sonra aynı `#gift=` tekrar talep edilebilir hale gelir.
- **Nasıl düzelir:** W0'da (orkestratör yetkisiyle, `types.ts` ve `stellar.ts`'ye dokunmadan) `src/chain/mock.ts` içine `bal`, `trusted`, `fundTx`, `claimedGifts` için `sessionStorage` (veya `localStorage`, anahtar `so.mock.state`) kalıcılığı ekleyin; reset/forget işleminde temizlenmesini sağlayın.

### K4. `kur-koprusu` (`c1-dex`) kaynak varlığı (`XLM`), tutarı ve canlı `PathQuote` eşleşmesini belirtmiyor; testnet `pathPay` başarısız olur
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:382`, `src/chain/stellar.ts:212-217`, `scripts/setup-testnet.ts:74-78`
- **Ne yanlış:** Spec `kur-koprusu` için yalnız `chain.islands()` (XLM, TRY, BRL, USDC) ve "most USDC" diyor; gönderilen varlığın `XLM` olması gerektiği (`STATE.md:14`'te geçse de spec ve `w2-lessons.md`'de yok) ve `quotePaths` tutarı yazılmamış. Ayrıca r2'de "local model from the quotes", r3'te "one bridge closes" ve "The real `pathPay` uses the live quote matching the r3 route" denmiş.
- **Neden önemli:** Gerçek testnet'te oyuncunun yalnız XLM'i ve USDC trustline'ı vardır; `from !== 'XLM'` seçilirse `pathPay` `insufficient` hatası verir. Daha da önemlisi, `stellar.ts:215` `destMin = 98% * quote.destAmount` gönderir; r2/r3 yerel slippage modeliyle üretilmiş yapay `destAmount` veya kapalı köprü nedeniyle canlı `quotePaths` listesinde olmayan bir rota `pathPay`'e verilirse testnet `op_under_dest_min` (`no_path`) ile reddeder.
- **Nasıl düzelir:** Spec'te açıkça yazın: (1) her tur `from = 'XLM'`, `to = 'USDC'`; (2) canlı `quotePaths('XLM', 'USDC', '10')` (veya sabit küçük XLM tutarı) r1 ve final `pathPay` için kullanılır; (3) r3'te kapatılan köprü `TRY` veya `BRL` ara durağından biri olur ve kalan açık rotanın **canlı** `PathQuote` nesnesi (yerel slippage modeliyle değiştirilmemiş `destAmount` ile) `MinigameResult.choice` olarak döndürülür.

### K5. `World` sözleşmesi paralel entegrasyon için eksik (`motion`, `gift`, doğrudan `focusLesson` ve klavye erişimi)
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:30`, `:61`, `:169`, `:223-234`, `docs/tasks/w1-world3d.md:17-29`, `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md:27`
- **Ne yanlış:** `src/world/api.ts` arayüzünde dört gerçek kullanım akışı karşılıksız kalmış:
  1. `Progress.motion` (`'system' | 'reduce' | 'full'`) Settings'ten değiştirildiğinde `World`'e aktarılamıyor (`showTitle()` ve `focusLesson()` `progress` bile almıyor; `setMotion` metodu yok).
  2. `#gift=S...` ekranı (`spec:61`: "the wanderer receives a parcel") için `World` metodu yok; W1 görevinde Gift ekranı hiç geçmiyor.
  3. `#/lesson/<id>` doğrudan açıldığında veya yenilendiğinde `showChapter` çağrılmadan `focusLesson(id)` çağrılır; `focusLesson`'ın ilgili bölüm sahnesini ve paletini kendisinin kurmak zorunda olduğu belirtilmemiş.
  4. `plan:27` her ekranın klavyeyle tamamen oynanabilir olmasını şart koşuyor ama `w1-world3d.md` DOM ada/bölüm/ay etiketlerinin odaklanabilir `<button>` olmasını veya klavyeyle `onPick` tetiklemesini hiç belirtmiyor.
- **Nasıl düzelir:** W0'da `src/world/api.ts`'ye `setMotion(mode: Progress['motion']): void`, `setPaused(paused: boolean): void` (bkz. Ö5) ve `showGift(): Promise<void>` (veya Gift'in `showTitle()` + DOM parcel animasyonuyla yapılacağı kararı) ekleyin. `w1-world3d.md`'ye şu iki şartı yazın: (a) `focusLesson(id)` öncesinde `showChapter`/`showGalaxy` çağrılmadan da sahneyi ve paleti tek başına kurabilmeli; (b) tüm harita etiketleri (Galaxy, Chapter, Timeline) klavyeyle odaklanabilir `<button>` olup Enter/Space ile `onPick` çağırmalı.

---

## Önemli Bulgular (9)

### Ö1. W2 kontrol noktası sırası Build Your Bridge teslimini riske atıyor; ara CP kabul kriterleri eksik
- **Konum:** `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md:50-56`, `docs/tasks/w2-lessons.md:39-46`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:416`
- **Ne yanlış:** Build Your Bridge son teslimine ~10,5 saat kalmışken (`2026-12-21 02:59 UTC`) W2 planı Ch1'in gerçek testnet oyunlarını CP1-CP3 arasına bölmüş; Ch1'i bütünleyen Gift landing (`#gift=`), Dojo (Soroban liderlik tablosu), Settings (anahtar dışa aktarma/sıfırlama) ve Ch1 e2e testini ise Ch2-Ch4'ün tamamı bittikten sonra CP6'ya koymuş. Ayrıca hem W1 hem W2'de dur-bekle protokolü metin olarak net olsa da, ara CP'lerde (`CP1..CPn-1`) tam `Kabul` yerine hangi doğrulamaların koşulacağı yazılmamış.
- **Neden önemli:** Zaman sıkışırsa ve W2 CP3-CP4'te kesilirse ilk teslim için kritik olan Ch1 akışı bile eksik kalır (`c1-gifts` bağlantısı açılamaz, `c1-contracts` skorları Dojo'da görülemez). Ayrıca ara CP'lerde Codex tam `Kabul`'ü sağlamaya çalışıp dur-bekle kuralını delebilir veya erken dummy kod yazabilir.
- **Nasıl düzelir:** W2 kontrol noktalarını dikey dilim (vertical slice) sırasına çekin:
  - CP1: Runner + progress + router + FakeWorld + `donen-yol` (`c1-keys`).
  - CP2: Kalan tüm Ch1 oyunları (`rezerv-butce`, `yeter-cogunluk`, `gumruk` base, `kur-koprusu`, `sise-mesaj`, `kontrat-tamiri`) + Ch1 içerikleri.
  - CP3: Gift landing + Dojo + Settings + Ch1 e2e (mock) → **bu noktada teslim edilebilir, uçtan uca çalışan Ch1 hazır**.
  - CP4-CP5: Ch2-Ch4 şablonları, varyantları ve ders içerikleri.
  - CP6: Final (`final-patron`), 73 olaylık Timeline, içerik bütünlüğü testi ve tam e2e.
  Her CP satırına yalnız o CP'nin kapısını ekleyin (örn. "CP1-CP5: `typecheck + build + ilgili unit testler + ekran görüntüleri`; tam `e2e` CP3 ve CP6'da").

### Ö2. `c1-lumens` (`fundWithFriendbot`) paralel başlatma istisnası ve `txs[id]` resume/replay çelişkisi
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:66-69`, `:150-157`, `:345`
- **Ne yanlış:** (1) `spec:67` `fundWithFriendbot`'un "oyun bu parayı harcadığı için" tur 1 ile paralel başladığını söylüyor; oysa `rezerv-butce` yerel bir bulmacadır ve `Chain` arayüzünde offer/data entry işlemi yoktur. Paralel başlatılan tx'in `step: 'minigame'` sırasında başarısız olması, oyuncunun 3 canı kaybedip oyunu baştan başlatması veya sayfayı yenilemesi `Resume` şemasında tanımlı değil. (2) `spec:68` "`txs[id]` doluysa resume'da tekrar gönderme" derken `:69` "tekrar oynamalar (replay) zincir işlemini yeniden çalıştırır" diyor.
- **Neden önemli:** Codex `if (progress.txs[id]) skip` yazarsa replay'ler asla yeni tx göndermez; `fundWithFriendbot`'u paralel başlatıp hata/yenileme durumunu yönetemezse `c1-lumens` kilitlenir veya yanlış sırada hata kartı çıkarır.
- **Nasıl düzelir:** `fundWithFriendbot`'u da diğer dersler gibi oyun kazanıldıktan sonra standart `chain` adımında çalıştırın (veya arka planda ön-ısıtma yapılıyorsa hata/sonucu yalnız `chain` adımına geçilince gösterin, `Resume`'u bozmayın). Resume korumasını `progress.txs[id]` yerine mevcut denemeye ait `progress.resume.tx` alanına bağlayın; replay başlarken yeni `resume` açılır.

### Ö3. İçerik doğruluğu riskleri: `secondary`/`reportedly` çelişkisi, kaynakta olmayan "backing" talebi ve `c2-wallets` yanlış güvenlik modeli
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:142-145`, `:333`, `:374`, `:380`, `docs/content/stellar-2026-timeline.md:49`, `:93`, `:289`, `:303`
- **Ne yanlış:**
  1. `spec:143,333` zaman çizelgesi gövdesinin (`body`) `stellar-2026-timeline.md`'den kopyalanmasını, `:145` ise `secondary: true` olayların gövdesinin `"reportedly"` içermesini istiyor. Kaynak dosyada secondary olayların gövdesinde `"reportedly"` geçmiyor. Üstelik `11-19-usde` (`timeline.md:290`) ve `12-06-aquarius` (`timeline.md:304`) maddelerinde `*(secondary)*` etiketi `Source:` satırında değil gövdenin sonunda; `03-19-amundi-spiko` (`timeline.md:51`) ise `*(secondary; Amundi is also listed in SDF's Q1 report)*` şeklinde karma.
  2. `gumruk · stablecoins` (`spec:380`) stablecoin'leri "issuer and backing" (ihraççı ve dayanak) bazında kutulara ayırmayı istiyor; ancak `docs/content/*.md` USDC, MGUSD ve YLDS'nin dayanak varlığını söylemiyor (ayrıca YLDS `secondary`).
  3. `donen-yol · wallets` (`spec:374`) "tek kurtarma cümlesini MetaMask, Varial, LOBSTR, Barça Mobile kapılarına yönlendir" diyor. Kaynaklara göre mevcut kurtarma cümlesinden otomatik Stellar adresi üreten yalnız MetaMask'tir; Barça Mobile (Wirex/Crossmint) uygulama içi cüzdandır ve kullanıcılara tek seed phrase'i 4 ayrı cüzdana girme fikri vermek hatalı/güvensizdir.
- **Nasıl düzelir:** (1) `secondary: true` olay listesini spec'te 10 ID olarak açıkça sabitleyin (`05-05-ylds`, `06-15-hacks-zk`, `07-06-undp`, `11-09-soroswap-stocks`, `11-19-usde`, `12-01-usdm1`, `12-06-aquarius`, `12-15-accra`, `12-17-moneygram-pq`, `12-17-instawards`; `03-19-amundi-spiko` SDF Q1 raporunda geçtiği için `false`) ve `"reportedly"` ifadesini bu 10 kartta UI rozeti veya açıkça düzenlenmiş cümleyle ekleyin. (2) `gumruk · stablecoins` kutu kriterini kaynakta gerçekten olan özelliklere ("issuer & key trait": Circle/CCTP, AllUnity/MiCA euro, MoneyGram/Bridge, Tether/1:1 shared supply, Figure/interest-bearing reportedly) daraltın. (3) `donen-yol · wallets` oyununu "her prompt'a uygun cüzdan kapısına yolu çevir" olarak yeniden yazın ("tek recovery phrase'i hepsine yönlendir" ifadesini çıkarın).

### Ö4. Mini oyun şablonlarında oynanışı bozan veya "tıkla-geç"e düşüren eksik kurallar
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:374-406`, `:70`, `:323`
- **Ne yanlış:** 17 şablonun çoğu konsept olarak yetişkin seviyesinde ve 30-90 sn'ye uygun, ancak şu şablonlarda Codex'in tek başına doğru karar veremeyeceği kural eksikleri var:
  1. **`donen-yol` (`:374`):** Halka çevirip kapıya yürümek ile "yoldaki iki anahtar, tabela, sandık ve anahtar isteyen NPC" arasındaki etkileşim akışı ve bunların klavye/dokunma kontrolleri tanımlı değil.
  2. **`rezerv-butce` (`:376`):** 0.00001 XLM işlem ücreti 0.5 XLM rezervin 50.000'de biri. Somut bir bütçe/sıra kısıtı (ör. 2.5 XLM cep ile toplam 4 görev tamamlamak için eski offer'ı silip 0.5 XLM rezervi geri açmak; ayrıca harcanabilir XLM maliyeti) yazılmazsa oyun ilkokul toplaması gibi kalır ve r3 "surge pricing" hiç hissedilmez.
  3. **`yeter-cogunluk` (`:378`):** Her kule için quorum slice eşiği (ör. 2/3 veya "tüm komşular") ve çatal (fork) koşulu tanımlanmamış; Codex gerçek quorum kesişimi yerine basit bağlı graf yapabilir. Ayrıca `c1-ledgers` canlı Horizon SSE akışı için zaman aşımı/yedek yok (Horizon SSE takılır ya da ağ yavaşlarsa çan turu sonsuza dek bekler).
  4. **`kontrat-tamiri` (`:386`):** r2'de eklenen yem ("trust the caller's name") bloğunu aktif sözleşmeden çıkarma/devre dışı bırakma kontrolü tanımlanmamış (kontroller yalnız sıralama değiştiriyor).
  5. **`kontrol-paneli · merchant-fees` (`:390`):** Kart (%3-5 ücret) ile Stellar cüzdanı arasında seçim yaptırıyor ama her ödemeyi cüzdana göndermeyi engelleyen kısıt yok; oyuncu sürekli "Stellar" basıp geçebilir ("tıkla-geç" yasağı ihlali).
  6. **`magara` (`:398`) ve `zaman-cizelgesi` (`:404`):** `magara`'da r1 kapı desen kilidinin ne olduğu, r2'de sahtekârı suçlama/onaylama tuşu ve r3'te "ikisi birden"in nasıl oynanacağı yazılmamış. `zaman-cizelgesi`'nde r1'de 6 olayı henüz bilmeyen oyuncu ipucu olmadan kör tahminle 3 hataya düşer.
  7. **`final-patron` (`:70`, `:323`, `:406`):** 3 perdede toplam kaç soru sorulacağı belirtilmemiş; ayrıca `:323` `final` için quiz tanımlarken `:70` yıldızların yalnız `final-patron` yüzdesiyle belirlendiğini söylüyor (quiz ekranı yine gösterilecek mi belirsiz).
  8. **Diğer kontrol boşlukları:** `gumruk · stablecoins` (`:380`) 5 kutu + ret için klavye tuşları yok; `saldiri` (`:396`) `c3-brake` quorum oyu toplama (dondurma sonrası gecikmeli oylama çubuğu mu, kule tıklama mı) ve `havuz` (`:394`) r3 teminat/margin çizgisinin tek kaydırıcıyla nasıl yönetileceği belirsiz.
- **Nasıl düzelir:** Her şablonun altına W2 başlamadan 1-2 cümlelik somut mekanik ve kontrol netleştirmesi ekleyin (özellikle `merchant-fees` için "sadece kartı olan turistler / cüzdan kabul etmeyen dükkanlar" kısıtı, `kontrat-tamiri` için `Backspace/Space` ile bloğu devre dışı bırakma, `yeter-cogunluk` için sabit eşikli slice kuralı ve 12 sn Horizon SSE timeout'u, `zaman-cizelgesi` r1 için kart üstünde kısa bağlam ipucu, `final` için 3+4+5=12 soru ve quiz adımının yıldızı değiştirmeyen kapanış sorusu olması).

### Ö5. Mobilde eşzamanlı 3D sahne + mini oyun render döngüsü ve ikinci WebGL bağlamı performans riski
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:33`, `:49`, `:234`, `:340`
- **Ne yanlış:** (1) Ders kaplaması (`#ui`, %92-96 opak krem panel) açıkken arka plandaki 3D dünya bulut sürüklenmesi ve ada sallanması yüzünden 60 fps çizmeye devam ediyor; `World` arayüzünde duraklatma (`setPaused`) yok. (2) `spec:340` mini oyunların kendi küçük `three.js` sahnesini açmasına izin veriyor, bu da aynı anda 2 aktif WebGL bağlamı demektir. (3) Bulutlar ve adalar her ekranda sürekli hareket ederken `:49`'daki "hiçbir şey hareket etmiyorken render on demand" kuralı normal modda hiç çalışmaz. (4) `:234` DOM ada etiketlerinin konum güncelleme yöntemi belirtilmemiş; sallanma sırasında `left/top` güncellenirse her karede DOM layout reflow oluşur.
- **Neden önemli:** 390 px orta seviye telefonda `dpr=2` + `antialias: true` + `alpha: true` arka plan sahnesi ile ön planda animasyonlu mini oyun (hele ikinci bir WebGL bağlamı) aynı anda çalışınca kare hızı düşer, cihaz ısınır ve mobil tarayıcı WebGL bağlamını düşürür (context lost). Ayrıca ikinci WebGL sahnesi `window.__soWorldInfo()` üçgen/draw-call bütçe ölçümünü atlatır.
- **Nasıl düzelir:** (1) `World.setPaused(paused: boolean)` ekleyin; W2 mini oyun açıkken (veya Settings/Dojo tam kaplama açıkken) 3D döngüyü duraklatıp son kareyi sabit tutsun. (2) Mini oyunları yalnız **2D Canvas / SVG / DOM** ile sınırlayın; ikinci `WebGLRenderer` açmayı yasaklayın. (3) DOM etiketlerini yalnız `transform: translate3d(...)` ile (tercihen ada sabit merkez noktasından, sallanma ofseti olmadan) güncelleyin.

### Ö6. 390×844 dikey mobilde ortografik kamera kadrajı ve 7 ada etiketinin çakışma riski
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:30`, `:234`, `docs/tasks/w1-world3d.md:39`
- **Ne yanlış:** Sabit dikey frustum kullanan bir `OrthographicCamera` 1440×900 ekranda (oran 1.60) rahat görünürken, 390×844 dikey telefonda (oran 0.46) yatay görüş alanı 3,5 kat daralır. Spec ve `w1-world3d.md` dikey/yatay ekran için kamera frustum hesaplaması veya dikey harita düzeni tanımlamıyor. Ayrıca Ch1'in 7 ders adasının tamamında aynı anda Fraunces DOM etiketleri göstermek 390 px genişlikte üst üste binmeye yol açar.
- **Neden önemli:** Galaksi haritasındaki 4 takımada ve bölüm haritasındaki 6-7 ada mobilde kenarlardan kesilir; çakışan etiketler Çıta #4 ("kalabalık değil"), #5 ("çakışma yok") ve `brain measure` (`vekil/oran.json`) kontrolünden kalır.
- **Nasıl düzelir:** `w1-world3d.md`'ye şu iki kuralı ekleyin: (1) kamera frustum'u görünür adaların 3D sınır kutusunu hem genişliğe hem yüksekliğe sığdıracak şekilde (`Math.min(vw/boxW, vh/boxH)`) hesaplanır (veya bölüm adaları dikey S-kıvrımıyla dizilir); (2) bölüm haritasında mobilde tam başlık etiketi yalnız `current` ve seçili/odaklı adada gösterilir, diğer adalarda sade numara/yıldız rozeti kullanılır.

### Ö7. Görsel yön referansla (`05-monument-valley-2.jpg`) iki noktada çelişiyor; "jenerik low-poly kutu" riski
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:31-45`, `/home/kaya/projects/brain/references/design/2026-12-20-stellarorbit/05-monument-valley-2.jpg`
- **Ne yanlış:**
  1. `spec:32` her adanın altına "blob contact shadow" (yumuşak radyal gölge düzlemi) koyuyor. Oysa adalar gökyüzünde yüzüyor; `05-monument-valley-2.jpg`'de yüzen adaların altında havada duran gölge diski yok (gölge yalnız ada zeminine basan karakter ve nesnelerin altında anlamlı).
  2. Palet tablosunda (`spec:36-43`) bölüm başına yalnız tek bir ada rengi (`island`, `islandShade`) + tek `accent` var. `05-monument-valley-2.jpg`'yi "AI işi basit küpler" olmaktan çıkaran ana öğeler koyu kontrast konik çatılar (lacivert-arduvaz), ada altındaki çok renkli yatay katman şeritleri, derin sıcak kemer kapıları ve ince flamalardır. Üstelik `mergeGeometries` (`spec:44`) `vertexColors: true` ile tek malzeme kullanmazsa ya tek renkli bloklar çıkar ya da malzeme grupları yüzünden draw call sayısı fırlar.
- **Neden önemli:** Yusuf önceki 2D pastel denemeyi "seçtiğim referanslara benzememiş" diyerek reddetti; Çıta #1 ("AI gibi durmasın") ve #2 ("görselle ikna etsin") burada belirleyici.
- **Nasıl düzelir:** (1) Blob gölgeyi yalnız karakter/NPC ve ada üstündeki objelere sınırlayın, yüzen ada altından kaldırın. (2) Her bölüm paletine koyu-yumuşak bir çatı/kapı kontrast rengi (ör. `#2f4052`, `#35524d`, `#44365c`, `#3a4663`, `#6b443c`) ve ada gövdesine 2-3 pastel katman şeridi ekleyin; birleştirilmiş ada geometrisinde tek malzeme + `vertexColors: true` (veya 3-ton yüzey normali shader'ı) zorunlu tutun.

### Ö8. W1 vekil incelemesi (`brain review`) `?world=demo` üzerindeki dev butonlarını puanlayacak
- **Konum:** `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md:66`, `docs/tasks/w1-world3d.md:38`
- **Ne yanlış:** `w1-world3d.md` `?world=demo` sayfasında tüm ekranları değiştiren geliştirici butonları istiyor; `plan:66` ise W1'in tasarım vekili incelemesini `?world=demo` üzerinde yapıyor.
- **Neden önemli:** Ekranda duran ham dev buton çubuğu vekilin boşluk/kalabalık/tutarlılık (`Çıta #4, #6`) ve `vekil/oran.json` ölçümlerini bozar, puanı 8'in altına çeker.
- **Nasıl düzelir:** `demo.ts` için temiz URL parametreleri tanımlayın: `?world=demo&screen=title&chrome=0` (ekran doğrudan açılır, dev çubuğu gizlenir). Hem Playwright ekran görüntüleri hem `brain review` bu temiz modda alınır.

### Ö9. Açık soru #1 (`final-patron` Soroban liderlik tablosu vs `PlanetId`) kararsız bırakılmış
- **Konum:** `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md:369`, `:420`
- **Ne yanlış:** `src/chain/types.ts` içindeki `PlanetId` 5 değerle donmuş (`birth | fuel | trust | bridge | gift`). Spec'te `final-patron` için Soroban panosu eklenip eklenmeyeceği açık soru olarak duruyor.
- **Neden önemli:** W2 `dojo.ts` ve `final` dersinin `chainAction`/skor kaydını yazarken bu karar net olmalı.
- **Nasıl düzelir:** Build Your Bridge için donmuş `src/chain/types.ts`'ye dokunmayıp `final-patron` en iyi süresini yerelde tutun (`spec:369` ile uyumlu); açık soruyu spec'ten "karar: yerel" olarak kapatın.

---

## Küçük Notlar (3/3)

1. **`index.html` meta açıklaması eski v1 metnini ve em-dash (`—`) taşıyor (`index.html:6`, `plan:17,40`):** W0 `index.html` iskeletini yazarken `<meta name="description">` içindeki "tiny pixel space game" ifadesini ve `—` karakterini temizleyin.
2. **`LESSON_META` `seed` indeksi 0-tabanlı mı 1-tabanlı mı belirsiz (`spec:194`):** W0'da 1-tabanlı (101..107, 201..206...) olarak sabitlemek deterministik ada üretimini korur.
3. **`c1-ledgers` mock modunda sentetik ledger numaraları gerçek `stellar.expert` adresine bağlanır (`spec:283`, `w2-lessons.md:21`):** Mock modda üretilen ledger bağlantıları gerçek testnet'te alakasız/404 sayfa açar; mock proof kartında bağlantıyı devre dışı veya "(mock)" etiketli göstermek yeterlidir.

---
Uygulandı: 3dcbdc8
