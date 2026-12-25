# h1-coin: code review (agy, 2026-12-25)

Read-only review of `main...h1-coin`; output recorded by the orchestrator. All six important findings and the three small ones were fixed afterwards.

Sonuç: DUZELT

Doğrulama: ../stellarorbit-b2 içinde npm run typecheck (0 hata) ve npm test (19 dosya, 144 geçti, 1 atlandı) geçti; 6 seviyenin tamamı BFS solver ile çözülebilir, l.best ve l.min değerleri
tutarlı, canlı PathQuote değiştirilmeden dönüyor, sayfadan çıkışta AbortController ile dinleyici ve zamanlayıcılar temizleniyor.

Kritik

Yok.

Önemli

1. **~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:195-211** — Azaltılmış harekette (ctx.reduced) reddedilen ödemenin nedeni 0 ms'de siliniyor.
    • Senaryo: Ayarlar'dan "Reduce" seçen veya sisteminde prefers-reduced-motion: reduce açık olan oyuncu arkadaşa yanlış para birimiyle ya da minimumun altında USDC ile ulaşıyor. refuse() okuma
    beklemesi için await animate(1500, ...) kullanıyor; animator(signal, true) anında t = 1 ile döndüğü için 1500 ms bekleme ve 700 ms geri sarma 0 ms'de bitiyor, satır 211'deki "Nothing was sent.
    You still have your 10 XLM." mesajı aynı karede "I asked for USDC, not ..." / "Only ... USDC. Your friend needs ..." mesajını eziyor. Oyuncu ödemenin neden reddedildiğini hiç okuyamıyor.
    • Öneri: Satır 197'de animate(1500, () => {}) yerine frame.ts'deki wait(signal, 1500) kullanın.
2. **~/projects/stellarorbit-b2/src/lessons/minigames/coin-art.ts:49-50 ve ~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:120-130** — Durak halkaları (.landing) ve Hint parlaması
(.landing.pulse) teklif karelerinin altında kalıp görünmez oluyor.
    • Senaryo: <g class="spots"> DOM'da ${rows} grubundan önce yer alıyor. Açık teklif karesi (<rect class="top">, 58×50 px, tam opak #ffe7a8) ${rows} içinde çizildiğinden 21 px yarıçaplı .
    landing halkasını (çap 45 px; azaltılmış harekette .pulse dahil tamamen) kapatıyor. 6 seviyenin hepsinde çözüm yolundaki en az bir adım (Seviye 1'in 1. adımı a, Seviye 2'de a, Seviye 3'te b,
    Seviye 4'te b ve c, Seviye 5'te e, Seviye 6'da b ve f ile her seviyede F) teklif ya da arkadaş üzerinde durduğu için hem durak göstergesi hem de Hint vurgusu bu adımlarda görünmüyor.
    • Öneri: <g class="spots"> katmanını ${rows} sonrasında (veya .fx hemen öncesinde) konumlandırın; teklif sembolünü kapatmamak için .landing halkasını daha ince/dışarı taşan çerçeve şeklinde
    çizin.
3. **~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:231 ve ~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:249-258** — Seviye 2 ve 3'teki 5 saniyelik açılış ipuçları
hiç kapanmıyor, 5 saniyede bir sonsuz döngüye giriyor.
    • Senaryo: Seviye 2 veya 3 açıldığında guide(), !past.length && !failed iken say(..., 5000) çağırıyor. 5 saniye sonra tipTimer bitip tip.classList.remove('on'); guide(); çalıştırıyor; oyuncu
    henüz hamle yapmadıysa guide() aynı say(..., 5000) çağrısını anında yeniden başlatıyor. İpucu ekrandan hiç kalkmıyor ve role="status" bölgesini her 5 saniyede bir tekrar güncelleyip yeni
    zamanlayıcı kuruyor.
    • Öneri: Seviye 2 ve 3 giriş ipuçlarını seviye başına tek seferlik bir bayrakla sınırlayın (veya say() zamanlayıcısında yalnız index === 0 için guide() çağırın).
4. **~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:253** — Seviye 1'de ilk hamlede aşağı kayan oyuncuya yanlış kılavuz metni gösteriliyor.
    • Senaryo: Seviye 1'de oyuncu ilk hamlede sağ yerine aşağı kayarsa elinde hâlâ 10 XLM olur (past.length === 1). guide() metni coin.money yerine !past.length ile seçtiği için, solver yukarı (d
    = 3) önermesine rağmen baloncuk "USDC in hand. Swipe down to your friend." yazar. Aynı sorun a teklifinden sonra sola kayınca da oluşur (sağa kayması gerekirken "Swipe down" der).
    • Öneri: Metni gerçek duruma göre belirleyin (coin.money !== 'USDC' iken teklife yönlendiren, coin.money === 'USDC' ve slide(l, coin, d).end === 'paid' iken arkadaşa yönlendiren, ara
    adımlarda yöne uygun kısa ifade).
5. **coin-game.ts:134,179-182,191,214-222,260-264** — Kayma ve geri sarma (refuse) sırasında Hint / yön kuyruğu yarışı.
    • Senaryo: (a) Kayma sürerken (busy === true) oyuncu önce Hint (hintNext = true), hemen ardından bir yön (next = d) verirse, kayma bitince go(queued) çalışır ama hintNext sıfırlanmaz; o yön
    duvara çarparsa hintNext takılı kalır ve sonraki bir kayma bitiminde oyuncu istemeden hint() patlayıp -80 puan düşer. (b) refuse() 2.2 saniye sürerken hintNext sıfırlanmaz ve geri sarma
    sırasında basılan yön/Hint tekrar next/hintNext içine yazılır; geri sarma bitince "Nothing was sent..." mesajı aynı karede hush() ile silinip istenmeyen hamle/ipucu çalışır.
    • Öneri: go() içinde yön kuyruğa alındığında/çalıştığında, rewind() içinde ve refuse() sonunda hem next = undefined hem hintNext = false sıfırlayın; geri sarma sürerken yeni girdi
    kuyruklamayın.
6. **coin.css:50-54,62** — 390 px mobilde Seviye 6 rotası panelden taşıyor.
    • Senaryo: .coin-game .route üzerinde flex-wrap: wrap yok ve her para birimi 24 px SVG + white-space: nowrap ile tek satıra diziliyor. Seviye 6'da 4 duraklı rota (10 XLM → 120 TRY → 25 BRL →
    5 USDC) ~375 px'i aşıyor; 390 px ekranda .controls iç genişliği 334 px olduğu için satır karttan taşıyor.
    • Öneri: .coin-game .route'a flex-wrap: wrap ekleyin ve @media (max-width: 640px) altında .route svg boyutunu 20 px civarına küçültün.


Küçük

1. **~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:58** — loading.then(...) içinde if (signal.aborted || !choice) return; kontrolü yok; quotePaths bitmeden başka derse geçilirse
eski mount oturumu onWinHook kaydını ezebilir veya choice yokken kazanma kancasını açabilir.
2. **coin-game.ts:92,278-281** — win() satır 278'de butonları devre dışı bırakıyor ama satır 281'deki draw() çağrısı .undo ve .again butonlarını !past.length (false) ile anında tekrar
etkinleştiriyor (tıklama phase !== 'play' ile engellense de kazanma animasyonu boyunca görsel olarak etkin kalıyorlar). draw() içinde phase !== 'play' || !past.length kullanın.
3. **~/projects/stellarorbit-b2/src/lessons/minigames/coin-game.ts:296-304** — 6. seviye sonunda Continue / Try again tıklandığında quotePaths yanıtı (testnet'te 30 sn'ye kadar) beklenirken buton
yalnız disabled oluyor, metin/prompt değişmiyor; bekleme sırasında "Checking live routes..." benzeri kısa bir durum göstergesi eklemek iyi olur.

