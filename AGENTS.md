# Stellar Orbit

Stellar'ı oyunla tanıtan piksel sanat web oyunu. İki hackathon'a teslim:
- Build Your Bridge (Stellar Passport), son teslim 2026-12-21 02:59 UTC
- Stellar Hacks: Full Orbit (DoraHacks), ~2026-12-29

Tasarım: `docs/superpowers/specs/2026-12-20-stellar-orbit-design.md`. Görevler: `docs/tasks/`.

## Kurallar
- Repo PUBLIC: sır (secret key, API key) asla commit edilmez. Testnet issuer/seed anahtarları yalnız yerel `.env` ya da `~/.config/stellarorbit/` altında.
- `dojoduelcharacters/` commit edilmez. Oyunda yalnız tasarım belgesindeki genel karakter listesi kullanılır (ünlü/telifli karakter yok).
- Oyun dili İngilizce. Ağ: testnet.

## Komutlar
- `npm run dev` — geliştirme sunucusu (`?chain=mock|testnet`)
- `npm run typecheck`, `npm test`, `npm run build`
- `src/chain/types.ts` sözleşmesi donmuş; değişiklik orkestratör onayıyla.

## Tasarım çıtası
- Piksel sanat: 11x16 karakterler, `crispEdges` / `image-rendering: pixelated`.
- Mobil öncelikli.
- Oyun hissi (animasyon, ses, geri bildirim) yüksek.
- Vekil review'u brain `flow-b` ile.
