# Kod Review: W3 Entegrasyon (`95a57ff..origin/w3-integrate`, `8d76c3d`)

- **İncelenen aralık:** `git diff 95a57ff..origin/w3-integrate` (`8d76c3d`)
- **Doğrulama:** `/home/kaya/projects/stellarorbit-w2` içinde `npm run typecheck`, `npm test` (17 dosya, 124 geçti / 1 atlandı) ve `npm run build` başarıyla geçti. Üretim derlemesi (`dist/`, `base: '/stellarorbit/'`) üzerinde Chromium ile canlı doğrulama yapıldı.
- **Önceki Ch1 oyunları review'u (`docs/reviews/ch1-games-agy.md`):** 2 kritik, 6 önemli ve 3 küçük bulgunun tamamı doğru biçimde düzeltilmiş (taze teklif + fonlu hesap/USDC trustline, köprü silmede bütçe iadesi, `sise-mesaj` 3. tur son tarihi, Reset'te `giftLink` silinmesi, Dojo eşzamanlı gönderim/sekme yarışı, async yükleme sonrası `onWinHook`, odaklanmış butonlarda Enter/Space, `kur-koprusu` bayat animasyon çökmesi, How to play sonrası süre başlangıcı, Settings geri oku, `gumruk`/`rezerv-butce`/abort temizliği).
- **Kapsam kontrolleri (temiz):**
  - Varsayılan ağ `testnet` (`?chain=mock` olmadıkça `StellarChain`); `?test=1` kancası testnet'te kapalı (`testing = mock && params.get('test') === '1'`).
  - `<3000 ms` ve `hooked` skorlar hem `award()` hem `fastestBoard()` hem Dojo `bestOf()` içinde eleniyor; reload sonrası `hooked` korunuyor.
  - `PLAYABLE = ['ch1']`: Bölüm 2–4 ve Final `?unlock=all` açıkken bile `Coming soon` kilidinde kalıyor; `?unlock=all` Ch1'in 7 dersini açıyor ve kalıcı olarak kaydetmiyor.
  - Yeni Soroban liderlik tablosu kontratı (`CCZ36GXBG5HVVZ7ZWAP55MAQJDVQQW5PVCDXLSUPI5NDBWCLG7H4ANKT`) geçerli StrKey sözleşme adresi; kaynak kodda eski kontrat kimliği, gizli anahtar, `Stellar Orbit` ya da em dash (`—`) yok.
  - X paylaşımı yalnız `location.origin + import.meta.env.BASE_URL` ve ders başlığını kullanıyor; metne veya URL'ye anahtar, adres, işlem özeti ya da `#gift=` bağlantısı girmiyor. OG / Twitter kart etiketleri ve 1200×630 `public/og.png` üretim çıktısında (`dist/og.png`) eksiksiz.
  - GitHub Pages `base: '/stellarorbit/'`: `dist/index.html` ve `dist/assets/*.css` içindeki font preload, `@font-face`, betik ve stil yolları `/stellarorbit/...` olarak doğru üretiliyor.
- **Özet:** **1 kritik, 3 önemli, 3 küçük** bulgu.

---

## Kritik

### 1. Başlık ekranındaki `Play` / `Continue` butonu basıldığında +128 px sağa sıçrıyor ve sol yarısından tıklanamıyor
- **Konum:** `src/game/shell.css:18, 21`, `src/world/title.css:11-28`, `src/world/maps.css:48`, `src/game/main.ts:6, 15, 165-177`
- **Ne yanlış:** `src/game/main.ts`, `../world/title.css`'ten sonra `./shell.css`'i içe aktarır.
  1. `shell.css:18`'deki `button:enabled:active { transform: scale(.96) }` seçicisi `(0,2,1)` özgüllüğüyle `title.css:21-24`'teki `.play { left: 50%; transform: translateX(-50%); }` kuralını `(0,1,0)` ezer. Kullanıcı **Play / Continue** butonuna bastığında (`mousedown` / dokunma), `translateX(-50%)` kaybolur ve buton genişliğinin yarısı kadar sağa fırlar. Üretim derlemesinde Chromium'da doğrulandı: `x: 597.7 → 725.7`; butonun sol yarısına tıklanınca imleç butonun dışında kalır, `click` olayı tetiklenmez ve sayfa `#/title`'da kalır.
  2. `shell.css:21`'deki `button:enabled:hover { background: #ffdab7 }` `(0,2,1)` hem `.title-actions button` `(0,1,1)` (Play ve Settings dişli ikonu) hem de `maps.css:48`'deki `.map-label:hover { background: white }` `(0,2,0)` kuralını ezer; başlık butonları şeffaf kalmak yerine `#ffdab7` kutuya dönüşür, harita etiketleri beyaz yerine `#ffdab7` olur.
- **Neden önemli:** Oyunun giriş ekranındaki ana başlatma düğmesi sol yarısından tıklayan gerçek kullanıcılarda (ve jüride) çalışmıyor; ayrıca W1'de onaylanan başlık ve harita buton görünümü bozuluyor.
- **Nasıl düzelir:** `shell.css:18`'de `transform: scale(.96)` yerine bağımsız `scale: .96` kullanın (böylece `.play`'in `transform: translateX(-50%)` konumu bozulmaz) ve `shell.css:18, 21`'deki global kurallardan başlık/harita düğmelerini (`:not(.play, .settings, .map-label)`) hariç tutun ya da `title.css` / `maps.css` kurallarının özgüllüğünü eşleştirin.

---

## Önemli

### 2. `giftLanding()` içinde `world.setPaused(false)` ve `body.still` çağrılmıyor
- **Konum:** `src/game/main.ts:227-240`
- **Ne yanlış:** `display()` her geçişte `world.setPaused(false)` (satır 149) ve `document.body.classList.toggle('still', reduced)` (satır 151) uygularken `giftLanding()` ikisini de çağırmıyor:
  1. Kullanıcı Settings, Dojo ya da bir mini oyun açıkken (`world.setPaused(true)`) aynı sekmede bir `#gift=S…` bağlantısına giderse (`hashchange`), `world.showGift()` duraklatılmış dünyada çalışır; `renderer.ts:109`'daki `if (... || idle()) return;` yüzünden 3D hediye sahnesi hiç çizilmez ve hediye kartının arkasında eski donmuş kare kalır.
  2. Settings'te `Motion: Reduce` seçmiş bir kullanıcı doğrudan `#gift=S…` bağlantısını açtığında `document.body` üzerinde `.still` sınıfı ayarlanmaz (canlıda doğrulandı: `body.still === false`); `.gift .parcel` CSS sallanma animasyonu azaltılmış hareket tercihine rağmen çalışır.
- **Neden önemli:** Duraklatılmış ekrandan hediye bağlantısına geçişte 3D dünya donuk kalır; doğrudan hediye bağlantısında kullanıcının azaltılmış hareket tercihi CSS animasyonlarına yansımaz.
- **Nasıl düzelir:** `giftLanding()` içinde `world.showGift()` öncesine `world.setPaused(false); document.body.classList.toggle('still', isReduced());` ekleyin.

### 3. `world.focusLesson()` aynı bölümde dersten derse doğrudan geçildiğinde sahneyi yeniden kurmuyor; yeni ada sis içinde soluk kalıyor
- **Konum:** `src/world/renderer.ts:210-217, 285-297`, `src/world/maps.ts:251-294`
- **Ne yanlış:** `mapView.focus(id)` (`maps.ts:261-277`), odaklanılan ada dışındaki tüm adaların vertex renklerini kalıcı olarak %68 sis rengine (`palette.fog`) yaklaştırır. `renderer.ts:288`'de `focusLesson(id)` yalnız `owner ? kind === 'chapter' && chapter === owner : kind === 'galaxy'` kontrolü yapar ve sahnenin zaten başka bir derse odaklanmış (`el.dataset.focus`) olduğunu kontrol etmez. Haritaya dönmeden aynı bölüm içinde başka bir derse geçildiğinde (`#/lesson/c1-keys` → `#/lesson/c1-lumens`, tarayıcı geçmişi veya `?unlock=all` doğrudan URL ile) `build()` atlanır; yeni hedef ada önceden %68 sisle soluklaştırıldığı için silik kalır ve eski `keeper` / `beacon` ağları `dispose()` edilmeden sahneden koparılır. Ayrıca ilk açılış doğrudan `#/lesson/<id>` ile yapıldığında `build()` içine verilen yapay `progressFor(id)` nesnesi `renderer.ts:217`'de kalıcı `progress` olarak saklanır.
- **Neden önemli:** Dersler arası doğrudan geçişte odaklanılan 3D ada kalıcı olarak soluk görünür ve GPU kaynakları sızar.
- **Nasıl düzelir:** `renderer.ts:288`'de `ready` koşuluna `!el.dataset.focus` ekleyin (`const ready = !el.dataset.focus && (owner ? kind === 'chapter' && chapter === owner : kind === 'galaxy');`), `progressFor(id)` fallback'inin gerçek `progress` alanının üzerine yazmamasını sağlayın.

### 4. Dojo ve Settings açıkken arka plandaki harita butonları odak (Tab) sırasında kalıyor
- **Konum:** `src/game/main.ts:72-78, 189-201`, `src/world/fallback.ts:49-57`
- **Ne yanlış:** `origin/w3-integrate` (`8d76c3d`) sürümünde `sheetHost()` yalnızca `world.setPaused(true)` çağırır; `#world` içindeki `.map-labels` butonları (DOM'da `#ui`'dan önce gelir) ne gizlenir ne de `inert` yapılır. Benzer şekilde WebGL olmayan `fallbackWorld()`'te `focusLesson()` `.flat-world` butonlarını gizlemez. Galaksi haritasından Dojo veya Settings'e geçen klavye kullanıcısı `Tab`/`Shift+Tab` ile yarı saydam panelin arkasındaki harita düğmelerine odaklanıp yanlışlıkla haritaya/başka ekrana geçebilir.
- **Neden önemli:** Klavyeyle gezinen kullanıcılar görünmeyen arka plan butonlarına düşer ve aktif sheet'ten istemeden ayrılır.
- **Nasıl düzelir:** Ders, Dojo, Settings ve Gift örtüleri açıkken `#world` üzerinde `inert = true` + `aria-hidden="true"` ayarlayın ve hem `.map-labels` hem fallback `.flat-world` butonlarını gizleyin (not: `stellarorbit-w2` çalışma ağacında henüz commit edilmemiş bir `cover()` taslağı mevcut; commit edilirken `.flat-world`'ü de kapsamalı).

---

## Küçük (3/3)

1. **`c1-gifts` aksiyon satırı mobilde `navigator.share` varken taşabiliyor** (`src/lessons/lesson.css:57`, `src/lessons/gift-share.ts:10-16`): `.lesson-card .gift-actions` üzerinde `flex-wrap: wrap` yok. Mobil tarayıcılarda (iOS Safari, Android Chrome) `Share…` düğmesi de eklendiğinde `Copy link`, `Share…` ve `Share on X` yan yana ~368 px tutar ve 390 px ekranda kartın 318 px iç genişliğini aşar. **Düzeltme:** `.lesson-card .gift-actions`'a `flex-wrap: wrap` ekleyin.
2. **Mock `c1-gifts` X metni ve skorsuz `c1-contracts` kanıt metni tutarsızlığı** (`src/lessons/gift-share.ts:15, 36-41`, `src/lessons/share.ts:14`, `src/lessons/runner.ts:171, 200`): Yıldız ekranı `!ctx.mock` ile mock modunda testnet iddiasını kapatırken, `c1-gifts` kanıt kartındaki `giftShare` her zaman *"Stellar testnet gift"* yazar. Ayrıca `c1-contracts` skor gönderilmeden bittiğinde (`r.tx === undefined`, ör. doğrudan link veya `<3000 ms` turlar) `boardNote` *"No board time yet..."* derken altındaki `lesson.proof` *"Your score went through the same checks..."* diyerek çelişir. **Düzeltme:** `giftShare`'e `mock` bayrağı geçirip mock metnini ayırın; `c1-contracts` kanıtında `r.tx` yoksa `lesson.proof` yerine skorsuz açıklama gösterin.
3. **`Play again` tekrarında `MutationObserver` birikiyor** (`src/lessons/runner.ts:199, 206-210`): Yıldız ekranında `Play again` tıklandığında `runLesson(...)` aynı `ctx.signal` ile özyinelemeli çağrıldığı için her tekrarda `el` üzerine fazladan bir `MutationObserver` daha bağlanır ve kullanıcı dersten çıkana kadar kalır. **Düzeltme:** `Play again` yeni bir `runLesson` yerine mevcut oturumda `r = begin(p, lesson, false); line = 0; void render();` akışını yeniden başlatsın.
