# Build Your Bridge hackathon araştırması (2026-12-20, 13:40 UTC)

## Kaynaklar
- Sayfa: https://demo.stellarpassport.xyz/hackathons/build-your-bridge-hackathon
- Açık API (giriş gerekmez): `GET https://demo.stellarpassport.xyz/api/hackathons/build-your-bridge-hackathon`, `/submissions`, `/participants`.
- Ham veri: `docs/veri/hackathon-2026-12-20.json`, `docs/veri/submissions-2026-12-20.json`.

## Takvim
- Son teslim: 2026-12-21T02:59Z = 21 Aralık 05:59 TR.
- Jüri 21-29 Aralık, sonuç 30 Aralık.

## Ödüller
- Build your Bridge: 600 / 300 / 200 USDC.
- Stellar Payments with Fystack & Gaian: 250 / 150 USDC.
- İkiden fazla ekosistem aracı (Reflector, Trustless Work, Passkey Kit, ZK) kullanana bonus.

## Teslim formu
- `project_name`, `repo_url` (zorunlu, public), `demo_url`, `video_url` (2-4 dk; jüri önce bunu izliyor), `summary`, `stellar_usage` (genelde jüri kriteri), Builder Profile URL, GitHub Profile URL (zorunlu).

## Uygunluk
- Her üyenin Passport builder profili + GitHub bağlı olmalı; yoksa diskalifiye.
- Yusuf'un katılımcı kaydında `github_username` null ve takımı yok (13:40 UTC itibarıyla) → önce GitHub bağlanmalı, tek kişilik takım kurulmalı.

## Rekabet
- 368 kayıt, 69 teslim (59 ana iz, 10 Gaian/Fystack izi).
- Kalabalık temalar:
  - Havale/remittance (~15).
  - Escrow/bounty (Trustless Work ile ~10): BountyBox, Lonca, Buruu, WageVault, Laudo, Otorga.
  - ROSCA/arisan: ArisanKita, StackUp, CirclePot.
  - RWA birikim: Constella, RWASplash, Rentstar.
  - Passkey cüzdan.
- AI ajan ödemeleri: Gremio, Hybrid PQ Signer, Tingi402 (x402 middleware), BridgeBot.
- Geliştirici araçları: StellarIDE, Tracebridge, TTLGuard, SorobanScope, CorridorKit, Prova (anchor test).

## Gaian izi (10 proje)
- Tuláy, Tilscan (VietQR/PIX + vault), CirclePot, Aevum, Countersign (tedarikçi QR doğrulama), Podium (ödül ödemesi, canlı demo), Korpuy, RateSniper (Fystack+Gaian, hedef kur), CorridorKit (Python SDK + Gaian), AgroVault.
- Güçlüleri: Podium, RateSniper, Countersign, Tilscan, CorridorKit.

## Gaian API
- Self-serve anahtar: https://client-admin.gaian.network ; sandbox: https://sandbox.gaian.network.
- Stellar chainId 148 (testnet, Circle test USDC, ödeme simüle).
- Akış: `POST /api/v2/users` → kyc → `POST /api/v2/quote` → `/orders` → `/orders/{id}/verify` (transactionHash) → `GET /orders/{id}`.
- İmza: HMAC-SHA256; başlıklar `X-Gaian-Key`, `X-Gaian-Signature` (base64url, padding'li), `X-Gaian-Timestamp`, `X-Request-ID` (UUID). Gövde anahtarları sıralı, kompakt JSON.
- Python urllib varsayılan User-Agent 403 alıyor; özel User-Agent ver.
- Ülkeler: VN, PH, BR, AR, PE, TH, ID, CO.
- Risk: KYC onaylı kullanıcı şart.

## Fystack
- Dokümandaki ağ listesinde Stellar yok (ETH, Base, Solana, Polygon, BSC, BTC, Tron); RateSniper yine de Fystack kullandığını söylüyor.
- HMAC auth, `@fystack/sdk`.

## Elde hazır olanlar
- `codekaya/x402-upto-stellar`: upto şeması (tavanı yetkilendir, gerçek kullanımı ödet, farkı iade); Soroban.
- `codekaya/pacta`: Trustless Work escrow (Stellar Pro 1.).

## Not
- Raven MCP (stellar-raven) 2026-12-14'te kaldırıldı; araştırma web + Passport API ile yapıldı.
