# W0 Sözleşme Review'u (agy)

İncelenen fark: `git diff main..origin/w0-contracts` (`abfe925`, worktree `/home/kaya/projects/stellarorbit-w0`).
Referanslar: `docs/tasks/w0-contracts.md`, `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`, `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`, `docs/tasks/w1-world3d.md`, `docs/tasks/w2-lessons.md`.

## Kısa Özet
- **Bulgu sayısı:** 0 kritik, 2 önemli, 2 küçük (toplam 4 bulgu).
- **Sözleşmeler (spec uyumu):** `src/game/types.ts`, `src/world/api.ts` ve `src/game/chapters.ts` spec ile birebir uyumlu. 6 paletin tüm 9 sütunu (`chapters.ts` ve `theme.css`), 26 `LESSON_META` maddesinin İngilizce başlıkları, NPC renk/şapka/aksesuarları, 1-tabanlı `seed` değerleri (101–107, 201–206, 301–306, 401–406, 500), `BOARD`, `setUnlockAll`, `chapterState` ve `lessonState` kuralları eksiksiz ve doğru.
- **Paralel çalışabilirlik (W1 + W2):** Temiz. `src/world/demo.ts` ve `src/game/main.ts` stub'ları yerli yerinde; `src/main.ts` yönlendirmesi, `playwright.config.ts` (`mobile` 390×844 + `desktop` 1440×900, `baseURL` ve `webServer.url` `/stellarorbit/`), `vitest` kapsamı (`src/**/*.test.ts`) ve sabitlenmiş paketler (`three` 0.187.0, `@types/three` 0.187.0, `@playwright/test` 1.66.1) hazır.
- **Donmuş dosyalar & güvenlik:** `src/chain/types.ts`, `src/chain/stellar.ts`, `src/chain/config.ts`, `scripts/**` ve `contracts/**` için `main` ile fark yok. Sır sızıntısı, dış CDN bağlantısı, `index.html`/sözleşmelerde em-dash veya "pixel" ifadesi yok; OFL font dosyaları geçerli woff2 + `OFL.txt`.
- **Doğrulama:** `npm run typecheck`, `npm test` (28 geçti, 1 canlı testnet testi atlandı) ve `npm run build` geçti. Hem `vite dev` hem `dist/` çıktısında `/fonts/...` yolları `/stellarorbit/fonts/...` olarak yazılıyor. Headless Chromium'da `/` ve `/?world=demo` konsol ve ağ hatasız açıldı (`Fraunces` yüklendi, sıcak gökyüzü gradyanı ve başlık göründü). `npx playwright test --list --pass-with-no-tests` yapılandırmayı hatasız okudu.

---

## Kritik Bulgular (0)
Yok.

---

## Önemli Bulgular (2)

### Ö1. Aynı oturumda `so.mock.state` silindiğinde ("Reset progress") `MockChain` bellekteki eski durumu koruyup geri yazar
- **Konum:** `src/chain/mock.ts:69-119`, `src/chain/mock.ts:151-173`
- **Ne yanlış:** `MockChain`, `so.secret` ve `so.mock.state` anahtarlarını yalnızca kurucuda (`restore`) bir kez okuyor. W2 Settings ekranındaki "Reset progress" işlemi `so.secret`'ı tutup `so.v2.progress` ve `so.mock.state`'i sildiğinde (`w2-lessons.md:23`), sayfa yenilenmeden devam eden aynı SPA oturumunda mevcut `MockChain` örneği eski `bal`, `trusted`, `fundTx` ve `claimedGifts` alanlarını bellekte tutmaya devam eder.
- **Neden önemli:** Testnet'te (`StellarChain`) "Reset progress" tam sayfa yenilemesi gerektirmez çünkü bakiyeler Horizon'dan canlı okunur. W2 Settings'i yeniden yüklemeden uygularsa `?chain=mock` modunda sıfırlama sonrası `fundWithFriendbot()` eski `fundTx`'i döndürür, eski bakiye/trustline kalır, önceki `#gift=` hâlâ `gift_claimed` verir ve bir sonraki yazmada (`addTrustline`, `pathPay`, `createGift`, `claimGift`) `save()` eski durumu `so.mock.state`'e **geri yazar**. Ayrıca `src/chain/mock.ts` W0'dan sonra donacağı için W2 bu dosyayı düzeltemez.
- **Nasıl düzelir:** `MockChain` içine `storage()` ile durumu hizalayan küçük bir `sync()` yardımcısı ekleyin ve durum okuyan/değiştiren metotların (`publicKey`, `ensureAccount`, `fundWithFriendbot`, `addTrustline`, `pathPay`, `createGift`, `claimGift`, `balances`) başında çağırın: `persisted` bayrağıyla `so.mock.state`'in kaydedildikten sonra dışarıdan silindiğini (`store.getItem(STATE_KEY) === null`) fark edince `bal`, `trusted` (`['XLM']`), `fundTx` (`null`) ve `claimedGifts`'i sıfırlayın; `so.secret` değiştiyse veya silindiyse `secret`/`pub` dahil sıfırlayıp `restore(store)` çalıştırın. `src/chain/mock.test.ts`'ye yeni örnek oluşturmadan (aynı `MockChain` örneği üstünde) `localStorage.removeItem('so.mock.state')` sonrası sıfırlama testi ekleyin.

### Ö2. `src/theme.css` içindeki `#ui > :where(:not(.boot-title))` kuralı ID özgüllüğü nedeniyle W2'nin HUD katmanlarında 3D dünyaya tıklamayı bloklayabilir
- **Konum:** `src/theme.css:120-122`
- **Ne yanlış:** `#ui > :where(:not(.boot-title)) { pointer-events: auto; }` kuralında `#ui` seçicisi `:where(...)` dışında kaldığı için kuralın CSS özgüllüğü `(1, 0, 0)` olur.
- **Neden önemli:** `src/theme.css` W0'dan sonra donuktur. W2 Galaxy, Chapter ve Timeline ekranlarında `#ui` içine tam ekran yerleştiren bir HUD sarmalayıcısı (ör. `.hud { inset: 0; pointer-events: none; }`) koyduğunda sınıf seçicisinin `(0, 1, 0)` özgüllüğü `(1, 0, 0)` karşısında yenilir; tam ekran sarmalayıcı `pointer-events: auto` kalır ve alttaki `#world` 3D sahnesine/ada butonlarına giden tüm tıklama ve dokunmaları yutar.
- **Nasıl düzelir:** Tüm seçiciyi `:where(...)` içine alarak özgüllüğü `(0, 0, 0)` yapın:
  ```css
  :where(#ui > :not(.boot-title)) {
    pointer-events: auto;
  }
  ```
  Böylece `#ui` altındaki öğeler varsayılan olarak yine tıklanabilir kalır, W2'deki herhangi bir `.class { pointer-events: none; }` kuralı ise `!important` ya da `#ui` hilesi olmadan kolayca ezer.

---

## Küçük Notlar (2/3)

1. **`src/chain/mock.ts:151-161`:** `ensureAccount()`, kurucu çalıştıktan sonra `localStorage`'a yazılmış bir `so.secret` anahtarını (başka sekme veya test hazırlığı) `StellarChain.ensureAccount()` (`src/chain/stellar.ts:138`) gibi benimsemek yerine yeni anahtarla üzerine yazar. Ö1'deki `sync()` eklendiğinde bu da kendiliğinden çözülür.
2. **`index.html:14-16`:** Açılış iskeletindeki `<h1 class="boot-title">Stellar Orbit</h1>` öğesi `#ui` içinde durur; W1'in `demo.ts` dosyası temiz ekran modunda (`?world=demo&screen=galaxy&chrome=0` vb.) bu başlığı kaldırmayı/gizlemeyi unutmamalıdır (W0'da hata değil, W1 devri için not).
