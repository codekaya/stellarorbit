# T1 — Chain layer (StellarChain, testnet setup, Soroban leaderboard)

Branch: `t1-chain` (from `main`). Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit.md`. Spec: `docs/superpowers/specs/2026-12-20-stellar-orbit-design.md`.

## Amaç
Real Stellar **testnet** implementation of the `Chain` interface (`src/chain/types.ts`, frozen), a one-time idempotent setup script for test assets + SDEX liquidity, and a Soroban leaderboard contract deployed to testnet.

## Kapsam
### Dokunulacak
- `src/chain/stellar.ts` — `export class StellarChain implements Chain`.
- `src/chain/config.ts` — public values only: network passphrase, Horizon `https://horizon-testnet.stellar.org`, RPC `https://soroban-testnet.stellar.org`, project issuer public key, decoy issuer public keys (+ their home domains), contract id.
- `scripts/setup-testnet.ts` — creates/funds via Friendbot: project issuer, market maker, 3 decoy issuers. Issues TRY, USDC, BRL from the project issuer with `home_domain` set. Decoy issuers also issue `USDC` with confusing home domains (look-alikes). Seeds SDEX offers so these paths exist with realistic rates and good depth: XLM→USDC, XLM→TRY→USDC, XLM→BRL→USDC, TRY→USDC, BRL→USDC, TRY→XLM→USDC. At least one multi-hop route must beat the direct XLM→USDC route (the game's "best bridge" lesson). Secrets saved to `~/.config/stellarorbit/.env` (mode 600), **never** in the repo. Prints the public config to paste into `config.ts`. Re-run is idempotent and tops up offers.
- `contracts/leaderboard/` — Rust soroban-sdk:
  - `submit(env, player: Address, planet: Symbol, ms: u32)` with `player.require_auth()`; keeps best (lowest) per player+planet and a top-10 list per planet.
  - `top(env, planet: Symbol) -> Vec<(Address, u32)>`
  - `best(env, player: Address, planet: Symbol) -> Option<u32>`
  - Unit tests; TTL extension on every write (persistent entries + instance).
- Contract deploy script (e.g. `scripts/deploy-contract.sh`), using the deployer key from `~/.config/stellarorbit/.env`.
- `src/chain/stellar.test.ts` — unit tests for pure helpers (error mapping, gift fragment parsing, quote mapping, amount formatting); plus an opt-in live test behind env `LIVE=1` running the full flow on testnet.
- `docs/chain.md` — section "Testnet setup" (how to run setup + deploy, where secrets live, how to rotate).
- `package.json` — add devDeps/scripts needed (e.g. `tsx`, `setup:testnet`).

### Dokunulmayacak
`src/game/**`, `src/ui/**`, `src/audio/**`, `index.html`, styles, `src/chain/types.ts` (contract frozen; if it must change, write it under `## Sorular` and stop), `src/chain/mock.ts`.

## Notes
- Toolchain: install as needed — rustup + `wasm32v1-none` target; stellar-cli from the official GitHub release binary (pinned version).
- `ensureAccount`: keypair in localStorage key `so.secret`; `created` true only when a new keypair was generated. `publicKey()` sync, null before.
- `fundWithFriendbot`: idempotent. If the account already exists/funded, return the original funding tx (first operation of the account via Horizon) instead of failing. Friendbot 429/5xx → `ChainError('friendbot')`.
- `trustOptions`: 1 real (project USDC issuer, `isReal: true`) + 3 decoys (same code `USDC`, different issuers, confusing home domains), shuffled.
- Bridge: the player holds only XLM (+ USDC trustline from TRUST). `islands()` returns `['XLM','TRY','BRL','USDC']`; bridge starts from XLM. Path payments use `strictSendPaths` / `pathPaymentStrictSend` with a slippage guard (destMin ≈ 98% of quote). `PathQuote.path` = intermediate asset codes.
- Gift: createAccount of a fresh keypair with starting XLM (+ optional USDC via trustline on the gift account) or a claimable balance — your choice. `createGift` link = `location.origin + location.pathname + '#gift=' + secret`. `claimGift` must move value into the player's account (e.g. accountMerge into player) and must throw `ChainError('gift_claimed')` if already claimed, `ChainError('gift_invalid')` for malformed/nonexistent.
- `submitScore` signs Soroban auth with the player's key and pays the fee from the player account (simulate → assemble → sign → send → poll). `topScores` via simulation (no fee).
- Map Horizon/RPC errors to `ChainErrorKind` (`tx_insufficient_balance`/`op_underfunded` → insufficient, `op_too_few_offers`/no paths → no_path, fetch failure/timeouts → network, contract errors → contract).
- No secret may appear in logs, commits or test snapshots. The live test uses a throwaway keypair.

## Kabul
- `npm run typecheck && npm test` pass.
- `cargo test` in `contracts/leaderboard` passes.
- `LIVE=1 npm test -- stellar` runs the full flow on testnet green (account → friendbot → trustline → path pay → gift create+claim+double-claim error → submit score → top).
- Contract deployed to testnet, id in `config.ts`.
- Setup script run once against testnet; offers visible on stellar.expert.
- `docs/chain.md` has "Testnet setup".
- `git grep -nE 'S[A-Z2-7]{55}'` finds no secret seeds.

## Çıktı
Branch `t1-chain` pushed. Update `## Durum` below with: what was done, contract id, issuer public keys, explorer links of a sample live run, known gaps. Report with the `hc send` line given in your prompt.

## Durum
T1 tamamlandı. StellarChain ve kurulum betikleri hazır. Testnet'te altı teklif, dört USDC ihraççısı ve [Soroban kontratı](https://stellar.expert/explorer/testnet/contract/CA3CB3QVF2LPVO6F72CSKMTOIVJASF47QFH4JLDHV2EIRFEIDU4UZ673) doğrulandı.

- Kontrat `CA3CB3QVF2LPVO6F72CSKMTOIVJASF47QFH4JLDHV2EIRFEIDU4UZ673` · [dağıtım işlemi](https://stellar.expert/explorer/testnet/tx/75edb4150c8a4ad583918966befcde21922f590a73ef99ba98efc14307367fbe)
- Proje (stellarorbit.github.io) `GBLMAGZTKIMMQBXUWJZSQO2WOCGVA2QHHPEOPYHCI4SODE37EPXLGPND`
- Taklit 1 (stellarorbit-github.io) `GCT4S73GXO7P6NEK7IVXON5NYD24JFF23ACHTAGKFK6J7ONQAX554BEW`
- Taklit 2 (stellar0rbit.github.io) `GD7GZE76HKTDMTMMHVNSVBISK4JSVLTIOIEVAOWCMODQUJYEGEPTFG35`
- Taklit 3 (free-usdc-airdrop.xyz) `GCKTCA5PP26XXPLDSYCNGO6HLU5ZCN4XDSJJBLVRPLXYJYAV5MP7YMWW`

[Kurulum işleminde altı teklif](https://stellar.expert/explorer/testnet/tx/88e14cae2d8159039c73893496dbcddbf45c779642094d660be3fb052d455b21) için “17 more operations” satırını açın. [Horizon açık teklifler](https://horizon-testnet.stellar.org/accounts/GB3TCCDXBHGQ4IWTOSSRRXEOT7SVFHNU2H65NSRBRFBSDSRJDD7H7UWY/offers). Yeniden kurulum miktarları tamamladı, ikinci tekrarda işlem üretmedi. 10 XLM ile TRY üzerinden 1.1086474, BRL üzerinden 1.0726736, doğrudan 1.0526315 USDC teklif edildi.

**Canlı örnek** (20 Aralık 2026) — [fund](https://stellar.expert/explorer/testnet/tx/11e40c9ec9323723bc90db9766c81c7359d24215eaf5adb8263acf3bca5c0f75) · [trust](https://stellar.expert/explorer/testnet/tx/c1839c1b291dc4ab8d31e3c5703008b23895556c6651f53bbb9a870264bd29fa) · [bridge](https://stellar.expert/explorer/testnet/tx/4283b75db8ac6095880aca8f7592c796778732d56cd9fcf1d67f4598cac293a1) · [gift](https://stellar.expert/explorer/testnet/tx/67aed0b450f30ce39f62290d7b30faf12a2d7c145477979761715536f1851130) · [claim](https://stellar.expert/explorer/testnet/tx/d41bfc007f35156e42d3e80e7822b51098b264524783df68e917f264e58e5e1b) · [submit](https://stellar.expert/explorer/testnet/tx/aed300f06a38c7c3e366b27ac3c8eaa31ee81cd3161829d5b867b6562d8f4fba) · [TRY/XLM/USDC](https://stellar.expert/explorer/testnet/tx/242ff1a0ae6e011fc502c0c0827f2f070a4bc0db74dd59962aafec200824d86d) · [first visit](https://stellar.expert/explorer/testnet/tx/6059cd31fbc91f2147050fcceb48dce065ccc409d92894276568e18a6fb4fe05)

**Kontroller** — Tip denetimi, 11 yerel JS testi, Vite derlemesi, 3 Rust testi, testnet akışı ve Chromium'da anahtar geri yükleme, fiyat ve skor okuma geçti. İlk girişte 25 XLM hediye ile hesap açılışı ve çifte talep hatası doğrulandı.

**Sınırlar** — Stellar Expert “Active Offers” sekmesi Chromium'da hata veriyor, teklifleri işlem ayrıntılarında ve Horizon'da kontrol ettik. Horizon bazen TRY → XLM → USDC rotasını listeden eliyor. İstemci bu durumda iki doğrudan adımı ardışık fiyatlayıp ödemeyi tek işlemde yapıyor. Hediye yalnız XLM taşır. Kontrat oyuncu imzasını doğrular, süre tarayıcıdan gelir. Mock ve testnet aynı anahtar adını kullandığından ayrı tarayıcı profili kullanın.

## Sorular
-
