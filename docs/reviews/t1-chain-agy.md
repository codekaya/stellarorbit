# Review — `t1-chain` (`main...origin/t1-chain`)

**Kapsam:** `src/chain/stellar.ts`, `src/chain/config.ts`, `src/chain/stellar.test.ts`, `contracts/leaderboard/`, `scripts/setup-testnet.ts`, `scripts/deploy-contract.sh`, `docs/chain.md`, `docs/tasks/t1-chain.md`, `package.json`, `STATE.md`.

**Doğrulama (salt okunur):**
- `npm run typecheck`, `npm test` (11 yerel test geçti, 1 canlı test atlandı), `cargo test --locked` (3 Rust testi geçti).
- Sır taraması (`git grep` + dalın tüm commit geçmişi): `S[A-Z2-7]{55}` sızıntısı yok; dondurulmuş `src/chain/types.ts` ve `src/chain/mock.ts` değiştirilmemiş.
- Canlı testnet doğrulaması: kontrat (`CA3CB3QV...`) instance ve WASM TTL ~57,9 gün (`liveUntilLedgerSeq: 7351566`); `top` simülasyonu tüm gezegenlerde çalışıyor; 4 ihraççının `home_domain` değerleri ve 6 SDEX teklifi (XLM→TRY→USDC ve XLM→BRL→USDC doğrudan XLM→USDC'yi geçiyor) canlıda mevcut.

---

## Gerçek hatalar (2)

### 1. İlk ziyarette hediye açan yeni oyuncu Friendbot'tan (10.000 XLM) kalıcı olarak mahrum kalır ve sonraki gezegenlerde `insufficient` ile tıkanır
- **Konum:** `src/chain/stellar.ts:244-254` (`claimGift`)
- **Sorun:** Hesabı henüz zincirde olmayan (`!recipient`) bir arkadaş, tutarı `>= 2.0002` XLM olan bir hediye bağlantısı açtığında (ör. 5, 10 veya testteki gibi 25 XLM) `claimGift` Friendbot'u çağırmadan doğrudan `createAccount(1 XLM) + accountMerge` ile hesabı zincirde oluşturuyor.
  - Ardından oyuncu **FUEL** gezegenine geldiğinde `fundWithFriendbot()` hesabın zaten var olduğunu görür ve Friendbot'u atlar (Stellar Friendbot zaten var olan hesabı `createAccountAlreadyExist` ile reddeder). Oyuncu 10.000 XLM yerine yalnızca hediye bakiyesiyle kalır.
  - **TRUST** (asgari rezerv 1,5 XLM'e çıkar) ve **BRIDGE** (ör. 10 XLM) sonrası: hediye 5–10 XLM ise **BRIDGE**'de, 25 XLM ise **GIFT**'te (yeni 25 XLM hediye oluşturma veya tekrar BRIDGE) `op_underfunded` → `ChainError('insufficient')` ile çıkmaza girer; `localStorage` silinmeden XLM alamaz.
- **Öneri:** `!recipient` durumunda önce `await this.fundWithFriendbot()` çağırıp (10.000 XLM + hediye birleşimi) `merge` çalıştırın; atomik `createAccount + accountMerge` yolunu yalnızca Friendbot başarısız olursa (`friendbot` hatası) ve bakiye `>= 2.0002` XLM ise yedek (fallback) olarak kullanın.

### 2. `?chain=mock` sonrası aynı tarayıcıda testnet'e geçildiğinde `ensureAccount()` BIRTH gezegeninde kalıcı olarak kilitlenir
- **Konum:** `src/chain/stellar.ts:122-144` (`constructor`, `ensureAccount`)
- **Sorun:** `MockChain` aynı origin'deki `localStorage['so.secret']` anahtarına geçerli CRC16 sağlaması olmayan sahte bir `S...` dizesi yazar. `StellarChain` yapıcısı `StrKey.isValidEd25519SecretSeed(saved)` ile bunu yok sayıp `this.key = null` bırakır, ancak `ensureAccount()` bu kontrolü yapmadan `Keypair.fromSecret(saved)` çağırır ve hatayı `ChainError('network', 'Check your saved browser key and site storage.')` olarak fırlatır.
  - Aynı tarayıcıda bir kez `?chain=mock` açmış kullanıcı, jüri veya geliştirici testnet'e geçtiğinde BIRTH gezegeninden hiç geçemez ve yanıltıcı bir `network` hatası alır.
- **Öneri:** `ensureAccount()` içinde `!saved || !StrKey.isValidEd25519SecretSeed(saved)` ise yeni `Keypair.random()` üretip `localStorage`'a yazın (`created: true`). Geçerli bir testnet anahtarı her zaman `isValidEd25519SecretSeed` testini geçtiği için gerçek hesaplara dokunmaz.

---

## Küçük notlar (3)

1. **Ondalıklı `ms` reddi (`src/chain/stellar.ts:275`):** `submitScore` `!Number.isInteger(ms)` için `ChainError('contract')` fırlatıyor; `types.ts` (`ms: number`) ve `MockChain` ondalıklı sayıları kabul ediyor. Oyun tarafı `performance.now()` farkını yuvarlamadan geçerse mock testleri geçip testnet'te başarısız olur; `Number.isFinite(ms)` kontrolüyle `Math.round(ms)` yapmak entegrasyon riskini kaldırır.
2. **Soroban `restorePreamble` eksikliği (`src/chain/stellar.ts:282-284`):** `@stellar/stellar-sdk` v17'de `rpc.Api.isSimulationSuccess(sim)` arşivlenmiş kayıt gerektiren `SimulateTransactionRestoreResponse` için de `true` döner. `isSimulationRestore(sim)` kontrol edilmediği için herhangi bir kayıt ~58 günlük TTL'den sonra arşivlenirse `sendTransaction` başarısız olur (hackathon süresinde mevcut ~58 günlük TTL nedeniyle tetiklenmez).
3. **Friendbot yanıtındaki `hash`'in atılması (`src/chain/stellar.ts:154-159`):** `fundWithFriendbot()` Friendbot'un HTTP 200 JSON yanıtındaki `hash` alanını kullanmak yerine `response.text()` ile atıp hemen `horizon.operations()` sorgusu yapıyor. Horizon okuma replikası 1 ledger geride kalırsa fonlama gerçekleştiği halde ilk istek `network` hatası verebilir (tekrar denemede düzelir); 200 yanıtından `hash` okunması hem fazladan ağ çağrısını hem de gecikme riskini kaldırır.

---

## Genel değerlendirme
Soroban kontratı (`player.require_auth()`, ilk-10/kişisel en iyi mantığı, kalıcı ve instance/WASM TTL uzatması), SDEX teklif kurulumu/idempotency'si, gizli anahtar hijyeni (`~/.config/stellarorbit/.env` 600, `STELLAR_ACCOUNT` ortam değişkeni, hata günlüklerinde sızıntı olmaması) ve birim/canlı test yapısı temiz ve sağlam. Yukarıdaki 2 gerçek hata düzeltilince birleşmeye hazır (not: `main` dalı dallanmadan sonra `STATE.md`'de ilerlediği için birleştirmede `STATE.md` çakışması çözülmeli).
