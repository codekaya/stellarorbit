# Kod Review: Bölüm 1 Mini Oyunları, Coach, Actions/Proof, Settings ve Dojo (`deb52cf..origin/w2b-games`)

- **İncelenen aralık:** `git diff deb52cf..origin/w2b-games` (50 dosya, +4319/-33)
- **Doğrulama:** `/home/kaya/projects/stellarorbit-w2b` içinde `npm run typecheck`, `npm test` (13 dosya, 99 geçti / 1 atlandı) ve `npm run build` başarıyla geçti.
- **İçerik ve donmuş sözleşme kontrolü:** Donmuş dosyalara dokunulmamış. `src/lessons/content/lessons.ts` içindeki tüm 15 kaynak URL'si `docs/content/*.md` dosyalarında mevcut; diyalog satırları ≤ 110 karakter; em dash yok; tüm sayısal ve olgusal iddialar kaynak dosyalarla uyumlu; ikinci `WebGLRenderer` yok.
- **Özet:** **2 kritik, 6 önemli, 3 küçük** bulgu.

---

## Kritik

### 1. `c1-dex` (`pathPay`) bayat teklifle kalıcı kilitlenme + `ensureAccount()` / fonlanmamış hesap eksikleri
- **Konum:** `src/lessons/actions.ts:12-29`, `src/lessons/runner.ts:13-17, 91-96`, `src/game/settings.ts:96-103`
- **Ne yanlış:**
  1. `kur-koprusu.ts` `quotePaths('XLM', 'USDC', '10')` çağrısını oyun başında (How to play ve 3 turdan ~60–90 sn önce) bir kez yapıyor. Testnet emir defteri bu sürede >%2 kayarsa `StellarChain.pathPay` `no_path` (`op_under_dest_min`) döner. Hata ekranında `Retry` aynı bayat `r.result.choice` teklifini yeniden gönderir; `Back to map` ise `p.resume`'u temizlemez. Oyuncu haritadan `c1-dex`'e tekrar girdiğinde `begin()` (`runner.ts:14`) `p.resume.lesson === 'c1-dex'` gördüğü için doğrudan `step: 'chain'` adımına ve aynı bayat teklife döner — başka bir derse girmeden veya ilerlemeyi sıfırlamadan `c1-dex` açılamaz.
  2. `actions.pathPay` (`actions.ts:12-16`), `actions.ts` içindeki diğer tüm aksiyonların aksine `await chain.ensureAccount()` çağırmaz.
  3. `settings.ts:96-103` içindeki **Forget browser key** `so.secret`'ı silerken `p.stars` ve `p.bestMs`'i korur; dolayısıyla `c1-dex`, `c1-gifts`, `c1-contracts` ve Dojo `Submit best` açık kalır. Sonrasında:
     - `c1-dex`: `ensureAccount()` olmadığı için doğrudan `Create your browser key first` (`network`) ile düşer; yeni hesapta XLM ve USDC trustline da yoktur.
     - `c1-gifts`, `c1-contracts` ve Dojo `Submit best`: `ensureAccount()` ile fonlanmamış yeni anahtar üretir, ardından testnet'te hesap defterde olmadığı için başarısız olur (`c1-contracts` ve Dojo yanıltıcı biçimde *"The scorekeeper missed your time"* gösterir).
     - Ayrıca `main.ts:165` ile desteklenen `?lesson=c1-contracts` doğrudan linki, `fastestBoard(p)` `null` döndüğü için oyunu kazanıp `submitScore` adımında kalıcı olarak takılır.
- **Neden önemli:** Testnet'te gerçek kullanıcıların en kolay takılacağı iki yol: (a) `c1-dex` sırasında fiyatın >%2 oynamasıyla dersin tamamen kilitlenmesi, (b) Settings'ten anahtarı unut dedikten sonra açık görünen Ch1 derslerinin ve Dojo'nun çalışmaması.
- **Nasıl düzelir:**
  - `actions.pathPay` başına `await chain.ensureAccount()` ekleyin; `no_path` alınırsa aynı `quote.path` için taze `quotePaths(quote.from, quote.to, quote.sendAmount)` çekip yeniden deneyin (ya da `runner.ts`'te `no_path` hatasında "Play again" ile `p.resume`'u sıfırlama seçeneği sunun).
  - `addTrustline` (`actions.ts:34-37`) gibi `pathPay`, `createGift`, `submitScore` ve Dojo `submit` öncesinde hesabın fonlu olduğundan (ve `pathPay` için USDC trustline'ından) emin olun; ya da "Forget browser key" sonrası kullanıcıyı `c1-lumens` ile yeniden fonlamaya yönlendiren açık bir kontrol/mesaj ekleyin.
  - `?lesson=c1-contracts` için `fastestBoard(p)` boşsa, o oyunun kendi `result.ms` değerini (veya açık bir bilgilendirme/geri dönüş yolunu) kullanın.

### 2. `yeter-cogunluk`: Köprü silme (`unlink`) bütçeyi geri vermiyor ve skoru düşürüyor
- **Konum:** `src/lessons/minigames/yeter-cogunluk.ts:171-180, 217`
- **Ne yanlış:** `toggle(a, b)` içinde oyuncunun kendi kurduğu bir köprüyü kaldırdığı dalda (`slices = unlink(slices, a, b); built.delete(key);`) `left++` unutulmuş. Köprü kurarken `left--` yapılıyor, bütçe bitince `else if (!left) void fork(c)` turu kaybettiriyor ve zaferde `const used = round.budget - left` ile puan kesiliyor.
- **Neden önemli:** Köprü kaldırma (`Delete` veya aynı iki kuleye tekrar dokunma) spec'te tanımlı temel kontrol. Oyuncu yanlış kurduğu bir köprüyü silse bile bütçesi geri gelmediği için tahtada bütçeden az köprü varken haksız yere `fork` ile can kaybedebilir ve sildiği köprüler için `-40` puan ceza yer.
- **Nasıl düzelir:** `yeter-cogunluk.ts:174`'te `built.delete(key);` satırının hemen ardından `left++;` ekleyin (veya `used` değerini `built.size` üzerinden hesaplayın).

---

## Önemli

### 3. `sise-mesaj` 3. turda yönergenin yarısı yok sayılarak kazanılabiliyor (ve daha çok puan veriyor)
- **Konum:** `src/lessons/minigames/bottle.ts:40-48`
- **Ne yanlış:** 3. turun yönergesi *"Ana and Ben may open it before day 5. Cleo only from day 2, before day 5. From day 5 it comes back to you. Nobody else, ever."* diyor, ancak 4 senaryonun hiçbirinde Ana, Ben veya Cleo 5. gün ve sonrasında denenmiyor (`scenarios[3]` yalnız `Stranger` gün 5 ve `You` gün 6 içeriyor). Oyuncu Ana ve Ben satırlarını başlangıçtaki `any time` hâlinde bırakıp, Cleo'da `AND before day 5` koymadan yalnız `NOT before day 2`, 4. satırı da `You | NOT before day 5` yaparsa tüm testler geçiyor.
- **Neden önemli:** Oyunun öğrettiği son tarih (deadline) ve iade koşulu boşa düşüyor; üstelik eksik/yanlış etiket 4 blokla 800 puan alırken doğru 8 bloklu çözüm 600 puan alıyor.
- **Nasıl düzelir:** 3. turun 4. senaryosuna (veya ek bir 5. senaryoya) gün 5'te `You` gelmeden önce `Ana`, `Ben` ve `Cleo` denemelerini ekleyin (örn. `[at('Stranger', 5), at('Ana', 5), at('Ben', 5), at('Cleo', 5), at('You', 6)]`, `expect: 4`).

### 4. Settings "Reset progress" `p.giftLink` alanını silmiyor
- **Konum:** `src/game/settings.ts:92-95`
- **Ne yanlış:** `Object.assign(p, fresh(), { muted, motion });` çalıştığında `fresh()` (`src/game/progress.ts:5-10`) opsiyonel `giftLink` anahtarını içermediği için mevcut `p.giftLink` (`#gift=S...` gizli anahtarı) `p` üzerinde kalır ve `ctx.persist()` ile `localStorage`'a geri yazılır.
- **Neden önemli:** İlerlemeyi sıfırlayan kullanıcının eski hediye gizli bağlantısı tarayıcı deposunda kalmaya devam eder.
- **Nasıl düzelir:** `settings.ts:94` ardından `delete p.giftLink;` ekleyin.

### 5. Dojo `Submit best` sırasında sekme değişimi ve eşzamanlı işlem yarışı
- **Konum:** `src/game/dojo.ts:75-96`
- **Ne yanlış:** `submit()` asenkron `chain.submitScore(planet, best)` tamamlanana kadar beklerken:
  1. Kullanıcı başka bir pano sekmesine geçerse, işlem bittiğinde `status` ve `mine()` / `void load()` çağrıları `planet === tab` kontrolü olmadan yeni seçili sekmenin altına yazılır (yanlış panoda "Sent" + tx linki görünür).
  2. İkinci sekmede de `Submit best` tıklanırsa aynı hesaptan iki eşzamanlı Soroban işlemi gönderilir ve testnet'te sıra numarası (`tx_bad_seq`) çakışmasıyla başarısız olur.
- **Neden önemli:** Soroban işlemleri testnet'te 3–10 sn sürer; beklerken sekmeler arasında dolaşan oyuncu yanlış pano durumu ve gereksiz işlem hatası görür.
- **Nasıl düzelir:** Aktif bir gönderim varken (`submitting` bayrağı ile) tüm sekmelerde `Submit best` butonunu devre dışı bırakın; işlem bittiğinde yalnızca `planet === tab` ise `status`, `mine()` ve `load()` güncelleyin.

### 6. `gumruk` ve `kur-koprusu`: `window.__so.win()` asenkron yükleme bitmeden açılıyor
- **Konum:** `src/lessons/minigames/gumruk.ts:34, 249-255` ve `src/lessons/minigames/kur-koprusu.ts:171-176, 199-208`
- **Ne yanlış:** Her iki oyun `ctx.onWinHook?.(...)` kaydını `mount()` başında senkron olarak yapıyor; oysa `real` (`trustOptions()`) ve `lanes`/`quotes` (`quotePaths()`) henüz yüklenmemiş oluyor.
  - `gumruk.ts:34`: `win()` erken çağrılırsa `if (!real) return;` yüzünden sessizce hiçbir şey yapmaz (e2e takılır).
  - `kur-koprusu.ts:171-176`: `win()` erken çağrılırsa `finalQuote` `undefined` olur; `actions.pathPay` `ChainError('no_path', 'No route was chosen')` fırlatır.
- **Neden önemli:** CP3 Playwright e2e testleri (`?chain=mock&test=1`) `window.__so` göründüğü anda `window.__so.win()` çağırır; `MockChain` `delay: [0, 0]` ile bile async çözündüğünden yarış durumu testleri kırar.
- **Nasıl düzelir:** `ctx.onWinHook?.(...)` çağrısını `gumruk.ts`'te `real` doğrulandıktan sonra (satır ~254), `kur-koprusu.ts`'te `lanes` doldurulduktan sonra (satır ~208) çalıştırın.

### 7. Klavye erişilebilirliği: `kur-koprusu` ve `kontrat-tamiri` odaklanmış butonlarda `Enter`/`Space` tuşlarını çalıyor
- **Konum:** `src/lessons/minigames/kur-koprusu.ts:465-466` ve `src/lessons/minigames/kontrat-tamiri.ts:327`
- **Ne yanlış:**
  - `kur-koprusu.ts:465-466`: `phase === 'turn'` iken global `keydown` dinleyicisi `e.target` kontrolü yapmadan `Enter` ile `send()`, `Space` ile `turn()` çalıştırıp `e.preventDefault()` yapıyor. Tab ile `Turn ⟳` veya `‹`/`›` butonuna gelip `Enter` basıldığında `Send` tetiklenir; `Send` butonunda `Space` basıldığında köprü döner.
  - `kontrat-tamiri.ts:327`: `phase === 'build'` iken `Space` tuşu odaklanmış öğeye bakmadan `toggle(selected)` çağırıyor. Kullanıcı Tab ile farklı bir satırın `.switch` butonuna ya da `Run the attacks` butonuna gelip `Space` bastığında o buton yerine `selected` satırı değişiyor.
- **Neden önemli:** Klavye + Tab kullanan oyuncular için temel buton aktivasyonu bozuluyor (diğer oyunlar `!(e.target as Element)?.closest?.('button')` kontrolü yapıyor).
- **Nasıl düzelir:** `kur-koprusu.ts`'te `Enter` ve `Space` için `(e.target as Element)?.closest?.('button')` varsa global kısayolu atlayın (`r`/`R` global kalsın). `kontrat-tamiri.ts`'te `e.key === ' '` için hedef bir `<button>` ise (`.switch` veya `.run`) yerel buton davranışına izin verin.

### 8. `kur-koprusu`: 2./3. turda kaybettikten hemen sonra yeniden başlatmada null dereference çökmesi
- **Konum:** `src/lessons/minigames/kur-koprusu.ts:325-327, 223, 360`
- **Ne yanlış:** `turn()` içindeki 240 ms köprü döndürme animasyonu `token === anim` kontrolü ile `plank(j, ...)` çağırıyor (`svg.querySelector('[data-span="${j}"] .plank')!`). `lose()` ve `start()` içinde `anim` artırılmıyor. Oyuncu 2. veya 3. turda (11 köprü, indeks 0–10) son canında 7–10 indeksli bir köprüyü döndürerek kaybeder ve 240 ms içinde `Enter`/tıklama ile oyunu 1. turdan (7 köprü, 0–6) yeniden başlatırsa, eski animasyon yeni SVG'de olmayan `data-span="10"` üzerinde `null.setAttribute` ile çöker.
- **Neden önemli:** Hızlı klavye yeniden başlatmasında yakalanmayan `TypeError` üretir.
- **Nasıl düzelir:** `start()` ve `lose()` başında `anim++;` yapın ve `plank()` içinde `?.setAttribute(...)` kullanın.

---

## Küçük (3/3)

1. **Liderlik tablosu süresi "How to play" okuma süresini de sayıyor** (`src/lessons/minigames/donen-yol.ts:320`, `rezerv-butce.ts:336`, `yeter-cogunluk.ts:316`, `gumruk.ts:258`): `kur-koprusu`, `sise-mesaj` ve `kontrat-tamiri` `howTo()` kapandıktan sonra `started = performance.now()` ile süreyi sıfırlarken bu dört oyun sıfırlamıyor (`gumruk` ayrıca `trustOptions()` beklemesini de katıyor). Bu süre Soroban panolarına (`birth`, `fuel`, `trust`) gönderiliyor. **Düzeltme:** `howTo` çözüldüğünde `started = performance.now()` atayın.
2. **Settings geri oku harici geçmişe çıkabiliyor** (`src/game/main.ts:141`): `nav(() => history.length > 1 ? history.back() : navigate({screen:'title'}))` doğrudan `#/settings` bağlantısıyla gelen bir kullanıcıyı geri tuşunda uygulamanın dışına atar. **Düzeltme:** Son uygulama içi görünümü saklayıp `navigate(prev)` kullanın.
3. **Küçük yaşam döngüsü/dokunma pürüzleri:**
   - `src/lessons/minigames/gumruk.ts:175, 199, 231`: 3. turdan yeniden başlarken `.clock-bar i` üzerindeki satır içi `style.scale` sıfırlanmıyor (1. turda takılı çubuk kalır); ayrıca `pointercancel` olayı `pointerup` ile aynı `end` işleyicisini kullandığı için sistemin iptal ettiği çapraz kaydırmada `|dx| >= 80` ise yanlışlıkla `decide()` tetiklenebilir (`pointercancel` yalnız görseli sıfırlamalı).
   - `src/lessons/minigames/rezerv-butce.ts:266-278`: `LONG_PRESS` zamanlayıcısı `signal` abort'unda temizlenmiyor ve `finish(false)` `phase` değerini değiştirmediği için 480 ms içinde dersten çıkılırsa `apply` tetiklenebilir.
   - `src/lessons/minigames/kur-koprusu.ts:141`, `sise-mesaj.ts:88`, `kontrat-tamiri.ts:64`: `ctx.signal.addEventListener('abort', ...)` çağrılarına `{ signal }` eklenmediği için oyun kazanıldıktan sonra closure ders bitene kadar tutuluyor.
