# W2 Kontrol Noktası 1 Review'u (agy)

İncelenen fark: `git diff main...origin/w2-lessons` (`b10c671`, worktree `/home/kaya/projects/stellarorbit-w2`; 4e12fa6 CP1 + b10c671 oyun/aksiyon/kanıt düzenlemesi dahil).
Referanslar: `docs/tasks/w2-lessons.md`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`, `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`, `AGENTS.md`.

## Kısa Özet
- **Bulgu sayısı:** 0 kritik, 5 önemli, 3 küçük (toplam 8 bulgu).
- **Sözleşme ve donmuş dosyalar:** `src/chain/**`, `src/world/**`, `src/game/types.ts`, `src/game/chapters.ts`, `src/main.ts`, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css` dokunulmamış. `@stellar/stellar-sdk` ve `donen-yol` dinamik import ile ayrı chunk'lara bölünüyor (`stellar` 593 kB ana pakete girmiyor). `src/` içinde em dash yok; `c1-keys` kaynak URL'si `docs/content/stellar-2026.md`'de mevcut.
- **Güçlü yanlar:** `runAction` (`WeakMap<Resume>`) + `r.tx` koruması çift gönderimi ve ders dışına çıkıp dönme yarışını iyi yönetiyor; `donen-yol` 3 tur (2→3→4 halka, 4→2→1 yedek hamle), par hesabı, halka sürükleme + ok/klavye oynanışı ve SVG izometrik ada görseli temiz ve yetişkin seviyesinde.
- **Doğrulama:** `/home/kaya/projects/stellarorbit-w2` üzerinde `npm run typecheck`, `npm test` (6 dosya, 49 geçti, 1 canlı testnet testi atlandı) ve `npm run build` geçti; `/tmp/stellarorbit-shots/w2/` mobil (390) ve masaüstü (1440) ekran görüntüleri incelendi.

---

## Kritik Bulgular (0)
Yok.

---

## Önemli Bulgular (5)

### Ö1. İlerleme depolama anahtarı sözleşmeye aykırı (`so.v2.progress` yerine `so.progress` / `so.progress.mock`) ve v1 kaydının üzerine yazıyor
- **Konum:** `src/game/progress.ts:75-81`, `src/game/main.ts:15`
- **Ne yanlış:** Spec (`Shared contract → src/game/types.ts`) depolama anahtarını `so.v2.progress` olarak sabitliyor. `progress.ts` varsayılan olarak v1'in anahtarı olan `'so.progress'` kullanıyor; `main.ts:15` ise testnet'te `'so.progress'`, mock'ta `'so.progress.mock'` seçiyor.
- **Neden önemli:** Sözleşme ihlali. Eski bir v1 `so.progress` kaydı göç ettirildiğinde yeni anahtara yazılmak yerine v1 kaydının üzerine yazılır; ayrıca CP3'te Settings "Reset progress" ve e2e testleri `so.v2.progress` anahtarını beklerken farklı anahtarlar birbiriyle uyumsuz kalır.
- **Nasıl düzelir:** `src/game/progress.ts` içinde `export const STORAGE_KEY = 'so.v2.progress'` tanımlayın. `load()` önce `so.v2.progress` anahtarını okusun; yoksa yalnız v1 göçü için `so.progress` anahtarına baksın ve `save()` her zaman `so.v2.progress`'e (mock ayrımı özellikle isteniyorsa orkestratör onayıyla `so.v2.progress.mock`'a) yazsın.

### Ö2. `chain` adımında `Retry` veya sayfa yenileme (reload) sırasında `.pending` kartı önceki kartın üzerine biniyor
- **Konum:** `src/lessons/runner.ts:116-140`, `src/lessons/lesson.css:44`
- **Ne yanlış:** `r.step === 'chain'` bloğu `el` içeriğini kontrol etmeden `el.append(wait)` çağırıyor. Mini oyun yeni bittiyse `.path-game` sahnesinin üstüne bekleme kartı gelmesi spec'e uygun; ancak iki gerçek senaryoda iki kart üst üste biner:
  1. Zincir hatasından sonra `Retry` tıklanınca `chain` zaten yüklü olduğundan (`!chain` false) `retry()` hata kartı ("The gate is closed" + `Back to map` düğmesi) DOM'da kalır ve `.pending` (`position: absolute; top: 50%; left: 50%`) tam üstüne biner.
  2. Sayfa `r.step === 'chain'` iken yenilenince satır 117'deki `"Opening the gate…"` kartı DOM'da kalır ve `wait` onun üstüne biner.
  Ek olarak `minigame → chain` geçişinde `el.dataset.step` `'chain'` olarak güncellenmiyor (`'minigame'` kalıyor).
- **Neden önemli:** Özellikle CP2+ yavaş testnet işlemlerinde (5–10 sn) Retry ve reload ekranları görsel olarak bozulur ve alttaki hata kartının `Back to map` düğmesi hâlâ görünür/tıklanabilir kalır.
- **Nasıl düzelir:** `r.step === 'chain'` başında `el.dataset.step = 'chain'` yapın. `el` içinde aktif bir oyun sahnesi (ör. `.path-game` veya oyun köküne ortak bir `[data-game]` niteliği) varsa `.pending`'i üstüne `append` edin; yoksa `card(lesson.title, pendingText[lesson.chainAction!] ?? 'Writing to the ledger…')` ile önceki yükleme/hata kartının yerine tek bir bekleme kartı çizin.

### Ö3. Geri dönen oyuncuda Başlık ekranı `Continue`/`Play` ayrımı, kaydedilen `p.view` ve `stars` adımında sekme kapatma akışı hatalı
- **Konum:** `src/game/main.ts:62,69-70,78-85`
- **Ne yanlış:**
  1. Başlık ekranı (`case 'title'`) yalnızca `p.resume` alanına bakıyor (`resume ? 'Continue' : 'Play'`). Oyuncu `c1-keys`'i bitirip `Back to map` ile çıkınca `p.resume` `null` olur; başlık ekranına döndüğünde yıldızları (`p.stars`) olmasına rağmen düğme **"Play"** yazar (spec: `Play (new player) or Continue (saved progress)`).
  2. `main.ts:69-70`, henüz önceki `p.view` okunmadan `p.view = view; persist();` ile kayıtlı ekranı `{ screen: 'title' }` üzerine yazar.
  3. Oyuncu `stars` ekranındayken `Back to map` demeden sekmeyi kapatıp daha sonra kök URL'den geri dönerse `el.querySelector('[data-step=stars]')` boş olduğu için `p.resume` (`step: 'stars'`) temizlenmez; `Continue` tıklayınca zaten tamamlanmış dersin yıldız ekranına geri düşer.
- **Neden önemli:** İlk dersi bitiren geri dönen oyuncu ya yeni oyuncu gibi `Play` görür ya da tamamlanmış dersin yıldız ekranında kalır; kayıtlı ilerleme/konum deneyimi bozulur.
- **Nasıl düzelir:** `const saved = Boolean(p.resume || Object.keys(p.stars).length)` ile `Continue` / `Play` seçin. `title` ekranına gelirken (veya ders dışı bir ekrana geçerken) `p.resume?.step === 'stars'` ise `p.resume = null` yapın. Önceki `p.view`'i `p.view = view` atamasından önce saklayıp `Continue` hedefinde aktif `resume` yoksa en son kalınan erişilebilir haritaya (`chapter`/`galaxy`) yönlendirin.

### Ö4. Azaltılmış hareket (`prefers-reduced-motion` / `motion: 'reduce'`) modunda tur sonu puan kartı 0 ms içinde kayboluyor
- **Konum:** `src/lessons/minigames/donen-yol.ts:124-135,205-208,229-236`
- **Ne yanlış:** `animate(ms, draw)` yardımcısı `ctx.reduced === true` iken ilk çağrıda senkron olarak `t = 1` ile çözülüyor. `walk()` sonunda `+1200 points · 2 moves · Par 2` tur özetini okutmak için gerçek bir zamanlayıcı yerine `await animate(900, () => {})` kullanılmış (`satır 234`).
- **Neden önemli:** Azaltılmış hareket kullanan oyuncular tur kazandıklarında puan ve hamle/par özetini hiç göremeden aynı karede sonraki tura (ya da 3. turda zincir adımına) atlanır; aynı şekilde yürüyüş sırasındaki anahtar toplama açıklamaları (`G…` / `S…`) da 0 ms içinde ilk seçim kartı tarafından ezilir.
- **Nasıl düzelir:** Hareket çizimleri için `animate()`'i koruyun; okunabilir geri bildirim beklemesi (`satır 234`) için `ctx.reduced` altında da bekleyen, `signal` iptaline duyarlı kısa bir `setTimeout` yardımcısı (ör. `pause(900, signal)`) kullanın.

### Ö5. `donen-yol` seçim/hata kartlarında klavye odak yönetimi ve `aria-live` eksik; kısa mobil ekranlarda `.station` sabit yüksekliği taşıyor
- **Konum:** `src/lessons/minigames/donen-yol.ts:45,154-174`, `src/lessons/minigames/path.css:37,80,93`
- **Ne yanlış:**
  1. `choose()` (`satır 169-174`) ve `lose()` (`satır 154-166`) `controls.innerHTML = ...` ile mevcut odaklı düğmeyi DOM'dan kaldırır; odak `document.body`'ye düşer ve yeni seçim/retry düğmesine taşınmaz. Ayrıca `.prompt` ve `.controls` içindeki hata/seçim kartlarında `aria-live` veya `role="alert"` bulunmaz.
  2. `path.css:93` (`@media (max-height: 740px)`) `.station` için `min-height` yerine sabit `height: 166px` tanımlar. `390×667` gibi kısa telefon ekranlarında 3 düğmeli kurye seçim kartı (`signature`: başlık + 2 satır soru + çok satıra sarılan 3 düğme) veya `Out of moves` kartı ~190 px'i aşarak sabit kutudan yukarıdaki ada sahnesine ve alt kenara taşar.
- **Neden önemli:** Klavye kullanıcısı her seçim/hata kartında `Tab` ile üstteki `Back`/`Home` düğmelerinden tekrar geçmek zorunda kalır; ekran okuyucu kullanıcıları yanlış anahtar uyarısını veya açılan soruyu duymaz; kısa mobil ekranlarda kart taşması yaşanır.
- **Nasıl düzelir:** `choose()` açıldığında ilk `[data-answer]` düğmesine, `lose()` açıldığında `.retry` düğmesine `.focus()` verin; `.prompt` öğesine `aria-live="polite"`, hata/seçim mesajlarına `role="status"` / `role="alert"` ekleyin. `path.css`'te `.station` için `height` yerine `min-height` kullanın.

---

## Küçük Notlar (3/3)

1. **`src/lessons/minigames/donen-yol.ts:26` ve `src/game/main.ts:105`:** `ctx.signal.addEventListener('abort', ...)` dinleyicisi oyun normal kazanıldığında (`finish(true)`) kaldırılmıyor; aynı derste `Play again` tıklandıkça eski `mount` kapanışı (`svg` DOM referansıyla birlikte) `ctx.signal` üzerinde birikir. Dinleyiciye `{ once: true, signal }` (iç `controller.signal`) geçerek temizleyin.
2. **`src/lessons/proof.ts:37`:** Spec her dersin tüm kaynaklarını bağlamayı ister (`sources: string[]`), ancak `proofCard` yalnızca `lesson.sources[0]` bağlantısını basıyor (`c1-keys` tek kaynaklı olduğundan şu an görünmüyor, CP2+ çok kaynaklı derslerde eksik kalır).
3. **`src/lessons/minigames/donen-yol.ts:36` ve `src/lessons/runner.ts:169`:** `donen-yol.ts:36`'da `<h1>Two Keys</h1>` sabit kodlu (CP4 `c2-wallets` / "Doors In" varyantında yanlış başlık çıkar); `runner.ts:169`'da yanlış quiz cevabında `"Answer At least 1 XLM"` iki nokta üst üste (`Answer:`) olmadan yazdırılıyor.
