# b2-lights: code review (agy, 2026-12-22)

Read-only review of `main...b2-lights`; output recorded by the orchestrator. All four important findings and the three small ones were fixed afterwards.

Sonuç: DUZELT
b2-lights dalı (main...b2-lights) ve görev dosyası (docs/tasks/b2-lights.md) salt okunur incelendi; tsc --noEmit (0 hata) ve birim testleri (18/18 dosya, 134 passed | 1
skipped) doğrulandı.
──────
Kritik
Yok.
Önemli
1. src/lessons/minigames/isles-game.ts:174-175, 224-225, 282-283 — Sayfadan çıkarken pickUp/giveBack sonrası getScreenCTM() null çökmesi ve zamanlayıcı sızıntısı
    • Ne yanlış: pickUp() ve giveBack() içinde await fly(...) sonrasında if (signal.aborted) return; kontrolü yok; doğrudan say(...) çağrılıyor. say() içinde de signal.aborted ve svg.
    getScreenCTM() null kontrolü yok.
    • Neden önemli: Oyuncu USDC/EURC alma ya da geri koyma animasyonu (260–320 ms) sürerken haritaya döndüğünde (Back / tarayıcı geri), main.ts ctx.signal'ı iptal edip el.replaceChildren() ile
    SVG'yi DOM'dan kaldırır. Sonraki frame'de fly() çözülünce say() çalışır, DOM'dan kopmuş SVG için svg.getScreenCTM() null döner ve matrixTransform(null!) / getScreenCTM()!.a satırında
    yakalanmayan TypeError fırlar (kopmasa bile finish() sonrası yeni tipTimer kurulur).
    • Nasıl düzelir: pickUp() (175. satır öncesi) ve giveBack() (225. satır öncesi) içine if (signal.aborted) return; ekle; say() başında da if (signal.aborted) return; const ctm = svg.
    getScreenCTM(); if (!ctm) return; kontrolü yapıp ctm kullan.
2. tests/e2e/ch1.spec.ts:38 — Bölüm e2e testi c1-lumens'te .how-to beklediği için kırılır
    • Ne yanlış: playLesson(), Bölüm 1'deki her ders (c1-lumens dahil) için await expect(page.locator('.how-to')).toBeVisible(); bekliyor. Yeni isles-game.ts howTo() kullanmıyor; review-fixes.
    spec.ts buna göre güncellenmiş ama ch1.spec.ts:38 unutulmuş.
    • Neden önemli: Birleştirme öncesi zorunlu olan bölüm e2e testi (tests/e2e/ch1.spec.ts) c1-lumens adımında kesin olarak başarısız olur.
    • Nasıl düzelir: ch1.spec.ts:38'de c1-lumens için svg.isles, diğer dersler için .how-to bekle (ör. await expect(page.locator(id === 'c1-lumens' ? 'svg.isles' : '.how-to')).toBeVisible();).
3. src/lessons/minigames/isles-game.ts:396-413 — Düğme odağında klavyenin kilitlenmesi ve animasyon sırasında eski s.at yakalanması
    • Ne yanlış:
        1. Satır 396'daki if (target?.closest?.('button')) return; tüm tuşları engelliyor. Kullanıcı fareyle Hint/Undo/Restart tıkladığında (veya Tab ile odaklandığında) odak düğmede kaldığı için
        ok tuşları, Shift+Ok, U, H, T artık hiç çalışmıyor.
        2. Satır 401-413'te ok tuşlarının hedefi (to = s.at + ...), Space (press(s.at)) ve T (walk(s.at)) değerleri act() kuyruğuna girmeden önce hesaplanıyor. Wick yürürken (busy === true)
        ikinci kez ok tuşuna basılırsa aynı ilk ada kuyruklanıp (varlık adasında) istenmeyen pickUp/giveBack tetiklenebilir; yürürken T basılırsa varlık almak yerine önceki adaya geri yürür,
        Space önceki adanın lambasını değiştirir.
    • Neden önemli: Gerçek kullanımda bir kez Hint veya Undo tıklayıp klavyeyle devam eden ya da hızlı tuşlayan kullanıcıda kontroller kilitlenir veya yanlış hamle yapar.
    • Nasıl düzelir: (1) target?.closest?.('button') korumasını yalnızca e.key === 'Enter' || e.key === ' ' için uygula (diğer oyunlardaki gibi). (2) Ok, Shift+Ok, Space ve T eylemlerinde s.at ve
    komşu hesabını act(async () => { ... }) içinde güncel durumdan yap.
4. src/lessons/minigames/isles.css:43-45, 72-73, 84 — Azaltılmış harekette Hint ve Seviye 1 rehber vurgusunun kaybolması
    • Ne yanlış: Hedef ada (.pulse .mark), hedef lamba (.lamp.pulse .halo) ve bekleme uyarısı (.tools .nudge) vurguları yalnızca CSS animasyonlarıyla çiziliyor. prefers-reduced-motion: reduce
    veya Ayarlar → Reduce (body.still, src/game/shell.css:121) açıkken animation: none !important bu animasyonları kapatıyor; sabit bir yedek stil olmadığı için .lamp.
    pulse .halo (opacity: 0) ve mevcut adadaki .pulse .mark (opacity: 0) tamamen görünmez kalıyor.
    • Neden önemli: Azaltılmış hareket modunda Hint'in veya Seviye 1 rehberinin hangi ada/lambayı işaret ettiği görsel olarak seçilemiyor.
    • Nasıl düzelir: @media (prefers-reduced-motion: reduce) ve .still altında sabit vurgular tanımla (ör. .isles .pulse .mark { fill-opacity: .75; stroke-opacity: 1 }, .isles .lamp.pulse .halo {
    opacity: .65 }, .isles-game .tools .nudge { box-shadow: 0 0 0 4px #ffc16d99 }).
──────
Küçük (en fazla 3)
1. src/lessons/minigames/isles-game.ts:277-288: Pencere boyutu değiştiğinde veya telefon döndürüldüğünde kalıcı ipucu (ms = 0, Seviye 1 rehberi / Hint) eski piksel
konumunda kalıyor; resize olayında mevcut ipucunu yeniden konumlandırmak daha temiz olur.
2. src/lessons/minigames/isles-game.ts:194: walker.classList.toggle('left', x2 < x) sınıfı ekleniyor ama src/lessons/minigames/isles.css
içinde .walker.left kuralı yok (ölü sınıf; yön çevirme eklenmeli ya da kaldırılmalı).
3. src/lessons/minigames/isles-game.ts:335-367: 850 ms'lik kazanma animasyonu sırasında phase = 'done' olduğu için Undo/Restart/Hint tıklamaları zaten etkisiz, ancak
düğmeler görsel olarak etkin kalıyor; win() başında devre dışı bırakılabilir.
──────
Kontrol edilip temiz bulunanlar
• Stellar bilgisinin doğruluğu: Tüm ifadeler doğru (1 XLM hesap taban rezervi = 2 sabit ışık, her trustline 0.5 XLM kilitler ve kapatınca serbest kalır, içinde varlık varken kapatılamaz, her
açma/kapama 1 işlem ve minimum ücret 0.00001 XLM / 100 stroop; em dash yok).
• Continue çift dokunma: Güvenli (Seviye 1–4'te start() anında phase = 'play' yapıp kontrolleri değiştiriyor; Seviye 5'te finish(true) controller.abort() ve signal.aborted korumalı).
• Fare/dokunma ile animasyon sırasında giriş & Undo/Restart/Hint: pending ve hintNext temiz çalışıyor; kazanma anında win() ikisini de sıfırlıyor.
• 390 px / 1440 px düzeni ve izometrik görünürlük: Purse ve 3 araç düğmesi 390 px'e sığıyor, yükselen ön adalar arka adaları kapatmıyor.
Sonuç: DUZELT
t8g'ye bildirim gönderildi (b2 kod review bitti). Sonuç: DUZELT (0 kritik, 4 önemli, 3 küçük).
 How's the CLI experience so far? Help us improve:
 [1] Good  [2] Fine  [3] Bad  [0] Skip
? for shortcuts                                                                                                                                                                auto · Gemini Neon · high
