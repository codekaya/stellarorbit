# b1 balon plan review'u (agy, 2026-12-22)

Plan review'u; kod review'u ayrıca yapılacak. 1 kritik, 4 önemli, 1 küçük; hepsi kabul edildi ve Codex'e iletildi.

1. **Kritik:** Repo public; tailnet önizleme adresi `vite.config.ts`'e yazılmasın.
   Düzeltme: `VITE_ALLOWED_HOSTS` ortam değişkeni.
2. **Önemli:** Kasaya dokunmak "basılı tut = yüksel" ile çakışır, bırakma ipucu geç çıkar.
   Düzeltme: ayrı geniş dokunma alanı; yakıt kilide yaklaşınca ipucu.
3. **Önemli:** "Son alınan düşer" kuralı USDC'yi düşürebilir; kapıya USDC'siz varış belirsiz.
   Düzeltme: dokunulan kasa düşer, D önce gereksizi bırakır; USDC'siz varışta ikinci USDC'li kontrol noktasına dönüş.
4. **Önemli:** `GameContext`'te `win()` yok (`onWinHook`); `.lives` ve `.station` yer kaplar; `goodScore` için puan kuralı yok.
   Düzeltme: üçü de netleştirildi.
5. **Önemli:** How to play panelinin kalkması `review-fixes.spec.ts` ile çelişir.
   Düzeltme: test güncellenir.
6. **Küçük:** Ücret "per operation" olmalı.
   Düzeltme: şerit metni.
