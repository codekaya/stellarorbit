# Stellar Atlas

Stellar Atlas: Stellar'ı ve Stellar'ın 2026'sını oyunla öğreten, Monument Valley 2 tarzı 3D web oyunu. İki hackathon'a teslim:
- Build Your Bridge (Stellar Passport), son teslim 2026-12-21 02:59 UTC
- Stellar Hacks: Full Orbit (DoraHacks), ~2026-12-29

Tasarım (v2): `docs/superpowers/specs/2026-12-20-stellar-orbit-v2-design.md`. Plan: `docs/superpowers/plans/2026-12-20-stellar-orbit-v2.md`. Görevler: `docs/tasks/` (W0 → W1 + W2 → W3). Review'lar: `docs/reviews/`.

## Kurallar
- Repo PUBLIC: sır (secret key, API key) asla commit edilmez. Testnet issuer/seed anahtarları yalnız yerel `.env` ya da `~/.config/stellarorbit/` altında.
- `dojoduelcharacters/` commit edilmez ve oyunda kullanılmaz. Karakterler özgün geometrik gezgin figürler (ünlü/telifli karakter yok, Ida benzeri yok).
- Oyun dili İngilizce, oyun metninde em dash yok. Ağ: testnet.
- Çalışma: Kod Codex yazar; her plan ve kod agy review'undan geçer (yedek: review-claude); UI vekil fits:true ve ≥8; her kontrol noktasında dur ve Yusuf'un onayını bekle.

## Komutlar
- `npm run dev` — geliştirme sunucusu (`?chain=mock|testnet`)
- `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e` (Playwright, `http://localhost:5199/stellarorbit/`)
- Dünya test sahnesi: `?world=demo&screen=<ad>&chrome=0` (vekil ve ekran görüntüleri bu temiz modda).
- Donmuş sözleşme (değişiklik orkestratör onayıyla): `src/chain/**`, `src/game/types.ts`, `src/game/chapters.ts`, `src/world/api.ts`, `src/main.ts`, `index.html`, `package.json`, `playwright.config.ts`, `public/fonts/`, `src/theme.css`.

## Tasarım çıtası
Brain `profile/design-taste.md` → `## Çıta` 10 kuralı geçerli; özellikle açık ve sıcak tema (koyu/neon uzay yok), AI/jenerik görünmeyen, açılışta canlı, kalabalık değil, lag/zıplama yok, yüklenirken iskelet.
- Yön: Monument Valley 2 tarzı gerçek 3D (three.js, ortografik izometrik kamera, düz gölgeli pastel, sis + bulut katmanlarıyla derinlik). Bölüm paletleri spec'te; koyu-yumuşak çatı/kapı kontrastı ve ada gövdesinde pastel katman şeritleri.
- Karakterler: özgün geometrik gezgin figürler (koni gövde, küre baş, şapka, atkı; yüz yok). Piksel sanat yok.
- Yazı: Fraunces (başlık) + Nunito (gövde), kendi sunucumuzda. Arayüz paneli krem, yuvarlak, yumuşak gölge.
- Mobil 390 px + masaüstü 1440 px ikisi de birinci sınıf; dokunma + klavye; azaltılmış hareket.
- Seçilen referans (Yusuf, 2026-12-20): ana Monument Valley 2 (`05-monument-valley-2.jpg`), ikincil Unpacking ve Islanders; brain `references/design/2026-12-20-stellarorbit/`.

## Tasarım vekili (akış B)
UI işini bitirince Yusuf'a vermeden önce vekile göster. İzin: Bash için `/home/kaya/projects/brain/bin/brain review:*`, `/home/kaya/projects/brain/bin/brain measure:*` ve `/home/kaya/projects/brain/bin/brain verdict:*` (Claude: `--allowedTools` ya da settings permissions.allow). İzin atlama modları (bypass/yolo) kullanma.
1. Sayfayı yerelde çalıştır, sonra: `/home/kaya/projects/brain/bin/brain review <url> --project . --round N` (N=1'den başla; çıktı JSON).
   Review önce sayfayı tarayıcıda ölçer (`vekil/oran.json`: oran, hiza, boşluk, yazı ölçeği). Ölçü ihlali `fits:false` demektir; `reasons`'ta `oran:` ile gelir ve ölçülen sayıyı + eşiği verir, onu düzelt. Açılan pencere varsa projenin `## Tasarım çıtası`na bir satır yaz: Ölçü: `--open <tıklanacak öğe seçicisi>` (kart kendiliğinden bulunmazsa `--card <seçici>`). Yalnız ölçmek için: `/home/kaya/projects/brain/bin/brain measure <url> --project .` (çıkış 0 geçti, 1 ihlal, 2 ölçülemedi ya da eksik ölçü: kart/pencere bulunamadı, `--open` pencere açmadı). Eksik ölçü review'da `warnings`'e düşer; seçiciyi düzeltip tekrar çalıştır.
2. Geçme çıtası: `fits:true` VE `predicted_score >= 8` (Yusuf 2026-12-02: "vekilin 6 vermesi yetersiz"). Altındaysa geçmemiş say. `fits:false` ya da puan < 8 ise `reasons`'ı düzelt, `--round N+1` ile tekrar çalıştır. En fazla 3 tur; `keep`'tekilere dokunma.
3. Çıta geçilince ya da 3. turdan sonra dur; Yusuf'a 2-3 cümle özet yaz (3 turda çıta geçilmediyse açıkça söyle).
4. Son mesajın SON satırı birebir şu olsun, başka bir şey eklenmesin (<review_id> SON turun JSON'undaki `review_id`):
`Kararın? (iyi / değil + istersen neden) — review: <review_id>`
5. Yusuf cevap verince: `/home/kaya/projects/brain/bin/brain verdict <review_id> iyi|değil [puan] "<neden>"` (neden: Yusuf'un kendi sözleri; puan: Yusuf açıkça 1-10 puan verdiyse, örn. `7`, yoksa yazma).
Karar yalnızca SON turun review_id'si için kaydedilir; önceki turlar asla loglanmaz.
Vekil hata verirse (JSON yok) Yusuf'a söyle; kararı kendin uydurma.
