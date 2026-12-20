# W1 3D Dünya Review'u — CP1 & CP2 (agy)

İncelenen fark: `git diff main...origin/w1-world3d` (`2677acf`, worktree `/home/kaya/projects/stellarorbit-w1`).
Referanslar: `docs/tasks/w1-world3d.md`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`, `src/world/api.ts`, `src/game/chapters.ts`, `src/game/types.ts`.
Kapsam: Kontrol noktası 1-2 (başlık ekranı, galaksi haritası ve bölüm haritaları).

## Kısa Özet
- **Bulgu sayısı:** 0 kritik, 4 önemli, 3 küçük (toplam 7 bulgu).
- **Görsel ve mimari durum (olumlu):** Başlık gözlemevi, Galaksi takımadaları + Meridian Lisbon + 12 kaideli zaman halkası ve bölüm merdiven/ada düzeni Monument Valley 2 referansına güçlü biçimde uyuyor (`roof` kontrastı, çok şeritli ada gövdeleri, kilitli adalarda %60 sis solması, yumuşak bulut/sis derinliği). `Masonry` tek malzeme + `vertexColors: true` + `flatShading: true` ile bütçenin çok altında kalıyor (27-34 draw call / 7k-11.6k üçgen; sınır 120 / 80k). Sahne geçişlerinde `dispose(scene)` geometri, malzeme ve `CanvasTexture`'ı temizliyor; `setPaused(true)` animasyon döngüsünü gerçekten durduruyor.
- **Doğrulama:** Worktree'de `npm run typecheck`, `npm test` (44 geçti, 1 canlı testnet testi atlandı) ve `npm run build` geçti. Ek olarak headless Chromium ile 6 görünüm boyutunda (`390×844`, `844×390`, `768×1024`, `720×600`, `1280×720`, `1440×900`) etiket çakışma/kırpılma taraması, `setPaused(true)` kare durdurma + yeniden boyutlandırma testi ve hızlı ekran geçişi testi çalıştırıldı.
- **CP3 kapsamı (bilinen eksikler):** `focusLesson`, `showTimeline`, `showGift`, `celebrate`, WebGL fallback ve `contextlost` kurtarma görev planında CP3'e ayrılmış durumda; bu incelemede CP2 engelleyicisi sayılmadı (bkz. Küçük Not #3).

---

## Kritik Bulgular (0)
Yok.

---

## Önemli Bulgular (4)

### Ö1. Başlık ekranının güneşli gökyüzü CSS'i yalnız `demo.ts` üzerinden yükleniyor; gerçek oyunda kaybolur
- **Konum:** `src/world/title.css:1-5`, `src/world/title.css:57-60`, `src/world/demo.ts:4`, `src/world/renderer.ts:12`
- **Ne yanlış:** `#world[data-view="title"]` için tanımlanan sıcak güneşli radyal gradyan arka planı (hem masaüstü hem `@media (orientation: portrait)` kuralı) `src/world/title.css` içinde yer alıyor. `title.css`'yi ise yalnız `src/world/demo.ts` import ediyor; `src/world/renderer.ts` yalnızca `maps.css`'yi import ediyor.
- **Neden önemli:** Gerçek oyun (`src/main.ts` → `src/game/main.ts`) `demo.ts`'yi hiç yüklemez. W2 `world.showTitle()` çağırdığında `#world` üzerinde `data-view="title"` ayarlansa bile bu CSS kuralı sayfada olmayacağı için Yusuf'un CP1'de onayladığı güneşli gökyüzü gerçek oyunda kaybolup `theme.css`'deki düz iki renkli gradyana düşer.
- **Nasıl düzelir:** `#world[data-view="title"]` ve `@media (orientation: portrait)` içindeki arka plan kurallarını `src/world/maps.css`'ye (veya `renderer.ts`'nin import ettiği ortak bir `world.css`'ye) taşıyın; `title.css` yalnız `demo.ts` arayüz öğelerini içersin.

### Ö2. `setPaused(true)` sırasında görünüm yeniden boyutlandığında 3D tuval tamamen silinir (boş şeffaf ekran)
- **Konum:** `src/world/renderer.ts:44-49`, `src/world/renderer.ts:56-72`
- **Ne yanlış:** `paused === true` iken `ResizeObserver` `resize()`'ı tetiklediğinde `renderer.setSize(w, h)` WebGL çizim tamponunu yeni boyuta geçirip şeffaf siyaha temizliyor; hemen ardından çağrılan `draw()` ise `if (!scene || paused || document.hidden) return;` yüzünden hiçbir kare çizmeden çıkıyor. Benzer şekilde 1 sn'lik harita giriş geçişi ortasında `setPaused(true)` çağrılırsa `schedule()` `map?.enter(1)` ile DOM etiketlerini son konuma atlatıyor ama `draw()` çalışmadığı için WebGL tuvali `0.96` ölçeğinde donup etiketlerle hizasını kaybediyor.
- **Neden önemli:** Spec ve görev kabul ölçütü "`setPaused(true)` render döngüsünü durdurur ve son kareyi ekranda tutar" der. Mobilde mini oyun, Settings veya Dojo açıkken adres çubuğu gizlenip açıldığında, klavye çıktığında ya da ekran döndürüldüğünde `ResizeObserver` tetiklenir ve yarı saydam krem panelin arkasındaki 3D dünya tamamen yok olur. (Headless Chromium'da doğrulandı: `paused` durumundayken `390×844 → 390×780` yeniden boyutlamada yalnız tuval PNG çıktısı 57.7 KB'tan 2.5 KB'lık tamamen boş şeffaf görüntüye düştü.)
- **Nasıl düzelir:** `paused === true` iken `resize()` içinde `renderer.setSize(...)` çağırmak yerine `needsResize = true` bayrağı tutup `setPaused(false)` olduğunda uygulayın (ya da boyut gerçekten değiştiğinde döngüyü başlatmadan tek bir durgun kare çizin). Geçiş ortasında `setPaused(true)` geldiğinde de DOM etiketlerinin tuvalden kopmaması için `map?.enter(1)` yalnız çizim yapılabiliyorken veya devam edildiğinde uygulanmalıdır.

### Ö3. Harita giriş animasyonunda kare başı layout okuma/yazma yapılıyor ve web fontları yüklenince etiket konumları yenilenmiyor
- **Konum:** `src/world/maps.ts:75-94`, `src/world/maps.ts:132-136`, `src/world/renderer.ts:111-114`
- **Ne yanlış:**
  1. Normal hareket modunda 1 saniyelik harita giriş geçişi boyunca `frame()` her animasyon karesinde (`~60 fps`) `map.enter(k)` → `positionLabels()` çağırıyor. `positionLabels()` döngü içinde her düğme için `classList.remove/toggle` yazıp hemen ardından `button.offsetWidth`/`button.offsetHeight` okuyor ve `style.transform` yazıyor.
  2. `theme.css` `font-display: swap` kullanıyor. Soğuk önbellekte `showGalaxy`/`showChapter` `Fraunces`/`Nunito` dosyaları inmeden çalıştığında `positionLabels()` yedek sistem fontu boyutlarıyla konum hesaplıyor; `reducedMotion` modunda veya 1 saniyelik geçiş bittikten sonra fontlar indiğinde `positionLabels()` bir daha çağrılmıyor.
- **Neden önemli:** (1) Her harita geçişinde ~60 kare boyunca DOM ölçü okuma/yazma çalıştırmak zayıf mobil cihazlarda gereksiz layout/CPU yükü oluşturur (spec: DOM etiketleri layout reflow üretmemeli). (2) `Fraunces` sistem serif fontundan daha geniş olduğu için font yüklendikten sonra özellikle `reducedMotion` modunda mobil genişletilmiş etiketler veya `2026 Timeline` düğmesi eski genişlik/yükseklik ofsetiyle kalıp kenara taşabilir ya da üst üste binebilir.
- **Nasıl düzelir:** `positionLabels()` içinde sınıf güncellemelerini, toplu `offsetWidth`/`offsetHeight` okumalarını ve `place(...)` yazımlarını ayrı fazlara bölün; giriş animasyonu karelerinde düğme boyutlarını yeniden ölçmek yerine önbellekten kullanın. `mapView` içinde `document.fonts?.ready.then(() => { if (layer.isConnected) positionLabels(); })` ekleyerek fontlar geldiğinde konumları bir kez güncelleyin.

### Ö4. Yatay mobil (`844×390`) Galaksi haritasında `2026 Timeline` etiketi `ch3` ve `ch4` etiketleriyle çakışıyor
- **Konum:** `src/world/maps.ts:86-93`, `src/world/maps.ts:100`, `src/world/maps.ts:117-122`, `src/world/layout.ts:5-8`
- **Ne yanlış:** `portrait = h > w || w < 720` koşulu yatay telefonda (`844×390`; `framing.test.ts:25`'te de test edilen ekran boyutu) masaüstü Galaksi düzenini seçiyor. Kısa dikey alanda `Meridian Lisbon` altına yerleştirilen `2026 Timeline` düğmesi (`y + button.offsetHeight + 6`), alt sıradaki `Wall Street Onchain` (`ch3`) ve `Tomorrow's Network` (`ch4`) etiketleriyle aynı dikey banda düşüp çakışıyor. (Playwright ile `844×390` üzerinde doğrulandı: `overlap:ch3+timeline`, `overlap:ch4+timeline`; diğer 5 test edilen boyutta — `390×844`, `768×1024`, `720×600`, `1280×720`, `1440×900` — çakışma/kırpılma yok.)
- **Neden önemli:** Kabul ölçütü hiçbir görünür etiketin çakışmamasını şart koşuyor; telefonu yatay tutan oyuncu Galaksi ekranında üç düğmeyi üst üste görür ve yanlış hedefe dokunur.
- **Nasıl düzelir:** Kısa yatay görünümde (`!portrait && h < 500` gibi) Galaksi `locations()` yatay açıklığını (`x`) biraz büyütün veya `free`/`halfH` hesabına `Meridian Lisbon` + `2026 Timeline` toplam yüksekliğini ekleyerek alt sıra etiketleriyle dikey/yatay boşluk bırakın.

---

## Küçük Notlar (3/3)

1. **`src/theme.css:125-137` (ve `index.html:7,15`) — Donmuş sözleşme dosyasındaki `.boot-title` değişikliği:** `index.html`'deki "Stellar Atlas" ad değişikliği orkestratör onaylı olmakla birlikte donmuş `src/theme.css` içindeki `.boot-title` konumu ve tipografisi de değiştirilmiş (`position: absolute; top: 7%`). W2'nin başlık ekranıyla çakışma veya yükleme sıçraması olmaması için bu değişikliğin `main`/W2 tarafıyla açıkça senkronize edilmesi gerekir.
2. **`src/world/maps.ts:67,138-157` & `src/world/renderer.ts:65-72,122-123` — 0×0 kapsayıcı koruması:** `el.clientWidth === 0 || el.clientHeight === 0` iken `resize()` erken döndüğünden `points` boş kalır; ardından `schedule()` → `draw()` → `map.animate()` `points[i].y` okurken `TypeError` fırlatabilir (`hit()` de `NaN` üretir). `animate()`, `positionLabels()` ve `hit()` başına `if (!points.length) return;` eklemek yeterlidir.
3. **`src/world/index.ts:3-8` — Kısmi `MapWorld` dönüş tipi (CP3 takibi):** `createWorld()` şimdilik `Promise<MapWorld>` döndürüyor (`focusLesson`, `showTimeline`, `showGift`, `celebrate` ve WebGL fallback CP3'te gelecek). W2 ile birleştirmeden önce `src/world/api.ts`'deki tam `Promise<World>` sözleşmesine döndürülmelidir.
