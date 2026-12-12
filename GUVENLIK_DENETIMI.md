# Kapra Robotics — 14 Maddelik Uygulama Güvenliği Denetim Raporu

Bu rapor, PCB üretim sipariş ve takip sisteminin (`siparis.html`, `takip.html`, `assets/siparis.js`, `assets/siparis.css`, `apps-script/Code.gs`, `apps-script/Fiyat.gs`, `apps-script/Guvenlik.gs`, `apps-script/appsscript.json`, `.gitignore`, Git geçmişi ve GitHub Pages yayını) iki aşamalı güvenlik incelemesini (1. tur tasarım/kodlama + 2. tur saldırgan gözüyle denetim) belgelemektedir.

---

## 14 Maddelik Özet Tablo

| # | Madde | Geçerli mi | Konum (dosya:satır) | Bulgu / Durum | Uygulanan Düzeltme | Kanıt Testi |
|---|---|---|---|---|---|---|
| 1 | Dışarıya açık yönetici rotaları | **Evet** | `apps-script/Code.gs:56-108`, `Code.gs:503` | Web App'te hiçbir yönetici işlemi yok; yalnız `siparis_olustur` ve `siparis_sorgula` kabul edilir. | `doGet`/`doPost` sıkı izin listesi, bilinmeyen işlemde `durum_kodu: 400`, yönetim yalnız Sheets `onEdit` tetikleyicisiyle. | `T01` (`scripts/test_guvenlik.js`) |
| 2 | IDOR | **Evet** | `apps-script/Code.gs:308-415`, `Guvenlik.gs:48-110` | Tahmin edilebilir kimlik veya tek alanla sorgu yok; Drive URL'si müşteriye dönmez. | Kriptografik `PCB-YYMMDD-XXXXX` + 128-bit takip anahtarı (SHA-256 hash) + `sabitZamanliEsitMi` üçlü doğrulama; yanıt beyaz listesi. | `T08` (`scripts/test_guvenlik.js`) |
| 3 | Ön yüzde API anahtarı | **Evet** | `assets/siparis.js:17-29`, `git grep` | Depo ve geçmişte hiçbir gizli anahtar bulunmadı; ön yüzde yalnız herkese açık Site Key ve Web App URL var. | Tüm gizli anahtarlar `ScriptProperties`'e ayrıldı; git geçmişi desenlerle tarandı (0 bulgu). | `T10` + `git log -G` taraması |
| 4 | İstemci taraflı fiyata güvenme | **Evet** | `apps-script/Fiyat.gs:81-125`, `Code.gs:152`, `siparis.js:510` | İstemci fiyat alanı gönderilmez; saldırgan gönderse bile arka uç tamamen yok sayar. | `siparisYukunuDogrula` yalnız izinli alanları yeni nesneye kopyalar; `sunucuFiyatiHesapla` her zaman sunucu tablosundan yeniden hesaplar. | `T04` (`scripts/test_guvenlik.js`) |
| 5 | Negatif / geçersiz miktar | **Evet** | `apps-script/Guvenlik.gs:349-535`, `Fiyat.gs:92-104` | Sayısal/tür manipülasyonu (`-5`, `0`, `2.5`, `1e9`, `NaN`, `Infinity`, dizi/nesne) ve prototip kirletme riski. | `tamSayiAralikDogrula`, `ondalikAralikDogrula`, `guvenliDuzNesneMi` ve `hasOwnProperty` kontrolleri uygulandı. | `T03` (`scripts/test_guvenlik.js`) |
| 6 | Doğrulanmamış ödeme webhook'u | **Hayır** (`ODEME=YOK`) | Yok (aşağıda şablon eklendi) | Bu sürümde ödeme ve webhook bulunmaz. | İleride iyzico/PayTR eklendiğinde kullanılmak üzere HMAC + tutar eşleştirme + idempotency şablonu aşağıya eklendi. | Mimari kontrol |
| 7 | Kuponun tekrar kullanılması | **Hayır** (kupon yok) | Yok | Bu sürümde kupon/indirim kodu özelliği yoktur. | İleride eklenirse `LockService` altında atomik kullanım işaretleme, süre ve e-posta başına sınır kuralı belgelendi. | Mimari kontrol |
| 8 | Kayıt sırasında rol yükseltme | **Hayır** (üyelik yok) | Yok | Bu sürümde kullanıcı kaydı/üyelik sistemi yoktur; istemciden `rol` alanı kabul edilmez. | İleride üyelik eklenirse rol istemciden alınmayacak, sunucuda sabit `musteri` atanacaktır. | Mimari kontrol |
| 9 | Hız sınırı eksikliği | **Evet** (sipariş & takip) | `apps-script/Guvenlik.gs:593-687`, `Code.gs:165-190`, `Code.gs:333-387` | Giriş/OTP yok ancak sipariş ve takip uçları kaba kuvvet/spam riskine açıktı. (2. turda takip kilidinde yarış koşulu yakalandı.) | Sunucu Turnstile + token replay engeli + `LockService` altında `CacheService` saatlik e-posta/genel limit + 5 takip hatasında 15 dk kilit. | `T02`, `T08` (`scripts/test_guvenlik.js`) |
| 10 | Prompt injection | **Hayır** (LLM yok) | Yok | Canlı akışta hiçbir LLM ajanı veya yapay zekâ çağrısı yoktur. | İleride BOM/not içeriği LangGraph vb. bir LLM'e verilirse izlenecek izolasyon ve insan onayı ilkeleri aşağıya yazıldı. | Mimari kontrol |
| 11 | Kullanıcı alanlarında XSS & formül enjeksiyonu | **Evet** | `assets/siparis.js`, `siparis.html:6`, `takip.html:6`, `Guvenlik.gs:114-149` | E-posta HTML'inde, ön yüz DOM yazımında ve Sheets/CSV dışa aktarımında enjeksiyon riski. (2. turda `=` başlayan e-posta ve `\|` karakteri yakalandı.) | Ön yüzde sıfır `innerHTML` (yalnız `textContent`), sıkı CSP `<meta>`, e-postada `htmlKacisla` + `epostaKonuTemizle`, Sheets'te `tabloHucreGuvenli`. | `T07`, `T10` (`scripts/test_guvenlik.js`) |
| 12 | Güvensiz dosya yükleme | **Evet** | `apps-script/Guvenlik.gs:174-345`, `Code.gs:205-225` | Sahte uzantı, zararlı MIME, yol geçişi (`../`), 25/40 MB aşımı, zip bombası, herkese açık paylaşım riski. | Uzantı izin listesi, gerçek magic-byte doğrulaması, istemci MIME yok sayma, sunucu dosya adı, `PRIVATE/NONE` paylaşım, arşiv açmama. | `T05`, `T06`, `T07`, `T09` |
| 13 | Dışarıya açık `.env` / `.git` | **Evet** | `.gitignore:1-12`, Git geçmişi, canlı GitHub Pages | Depo herkese açık olduğundan gizli dosya sızıntısı kritik risktir. | `.gitignore` içine `.env*`, `*.key`, `*.pem`, `credentials*.json`, `.clasprc.json` eklendi; canlıda `/.env` ve `/.git/config` 404 doğrulandı. | Canlı 404 + `git log -G` |
| 14 | SQL injection | **Hayır** (SQL yok; Sheets eşdeğeri **Evet**) | `apps-script/Code.gs:355-372`, `Guvenlik.gs:132-149` | İlişkisel SQL veritabanı yok; eşdeğer risk Sheets formül enjeksiyonu ve ham arama sorgusudur. | `getDataRange().getValues()` ile bellekte sabit zamanlı eşleştirme + `tabloHucreGuvenli`; gelecekte SQL/PocketBase için parametreli sorgu kuralı. | `T07`, `T08` |

---

## İkinci Tur (Saldırgan Gözüyle) Denetimde Yakalanan ve Düzeltilen Bulgular

İlk kodlama turunun ardından tüm kod tabanı saldırgan gözüyle tekrar tarandı ve şu **5 ek açık/zayıflık** tespit edilip kodda düzeltildi:

1. **Takip kilidinde eşzamanlı yarış koşulu (Race Condition) — `apps-script/Code.gs:333`:**
   - *İlk tur durumu:* `siparisSorgulaIsleyici` içinde `takipKilitliMi` ve `takipHatasiKaydet` çağrıları `LockService` dışında çalışıyordu. Paralel 20 istekle 5 deneme kilidi aşılabilirdi.
   - *Düzeltme:* Sorgu ve sayaç güncellemesi `LockService.getScriptLock()` içine alındı; ek olarak genel saatlik takip sorgu hız sınırı (`rl_global_track`, 300/saat) eklendi.
2. **E-posta yerel bölümünde formül tetikleyici karakter riski — `apps-script/Guvenlik.gs:38`:**
   - *İlk tur durumu:* İlk e-posta deseni `=evil@ornek.com` veya `-test@ornek.com` gibi başlangıcı formül karakteri olan adreslere izin verebiliyordu.
   - *Düzeltme:* `EPOSTA_DESEN` yerel bölümün mutlaka `[A-Za-z0-9]` ile başlamasını zorunlu kılacak şekilde sıkılaştırıldı.
3. **Prototip kirletme ve `Object.prototype` özelliği sızıntısı — `apps-script/Guvenlik.gs:160`, `apps-script/Fiyat.gs:92`:**
   - *İlk tur durumu:* Fiyat tablosu aramaları doğrudan `tablo[anahtar]` biçimindeydi (`toString`, `constructor` gibi kalıtılan anahtarlara karşı savunmasız).
   - *Düzeltme:* `guvenliDuzNesneMi` ile `__proto__`/`constructor`/`prototype` anahtarları reddedildi; `Fiyat.gs` içinde tüm tablo okumaları `Object.prototype.hasOwnProperty.call` ile güvenceye alındı.
4. **E-posta konu satırında CRLF başlık enjeksiyonu ve `|` formül karakteri — `apps-script/Guvenlik.gs:142-155`, `apps-script/Code.gs:445,478,527`:**
   - *İlk tur durumu:* `durumDegisinceBildir` tablodan okunan `siparisNo` değerini doğrudan konu satırına koyuyordu; `tabloHucreGuvenli` eski Excel DDE `|` karakterini kapsamıyordu.
   - *Düzeltme:* `epostaKonuTemizle` eklendi; `tabloHucreGuvenli` başlangıçtaki `|` karakterini de `'` ile kaçışlayacak biçimde genişletildi.
5. **Ön yüz HTTPS uç nokta doğrulaması ve sipariş no çakışma koruması — `assets/siparis.js:228`, `apps-script/Code.gs:195`:**
   - *Düzeltme:* Ön yüzde `WEB_APP_URL` değerinin mutlaka `https://script.google.com/macros/s/` ile başlaması zorunlu kılındı; arka uçta Drive'da aynı sipariş adında klasör varsa yeni rastgele `siparisNo` üretme döngüsü eklendi.

---

## Geçerli Olmayan Maddeler ve Gelecek Şablonları

### Madde 6 — Ödeme Webhook'u (Geçerli Değil: `ODEME=YOK`)
Bu sürümde ödeme alınmaz. İleride **iyzico** veya **PayTR** eklendiğinde Apps Script yerine gerçek HTTP başlık/HMAC doğrulaması yapan bir sunucu (Cloudflare Worker veya benzeri) üzerinde şu şablon uygulanmalıdır:

```javascript
// Gelecek ödeme webhook şablonu (iyzico / PayTR)
function odemeWebhookDogrula(hamGovde, gelenImza, odemeId, siparisNo, odenenTutar) {
  // 1. Ham gövde üzerinden HMAC-SHA256 imza doğrulaması (sabit zamanlı)
  const beklenenImza = hmacSha256Hex(hamGovde, SECRET_WEBHOOK_KEY);
  if (!sabitZamanliEsitMi(beklenenImza, gelenImza)) {
    return { ok: false, kod: 401 };
  }
  // 2. Tekrar oynatma (replay) ve idempotency koruması (LockService / DB unique constraint)
  if (dahaOnceIslendiMi(odemeId)) {
    return { ok: true, mesaj: "Zaten işlendi" };
  }
  // 3. Tutar ve para biriminin sunucudaki sipariş kaydıyla birebir eşleşmesi
  const siparis = siparisiGetir(siparisNo);
  if (!siparis || Number(odenenTutar) !== Number(siparis.sunucu_tutari)) {
    return { ok: false, kod: 400 };
  }
  odemeIslendiOlarakIsaretle(odemeId, siparisNo);
  return { ok: true };
}
```

### Madde 7 — Kupon Tekrar Kullanımı (Geçerli Değil)
Kupon sistemi yoktur. İleride eklenirse kupon kodları yalnız sunucuda (Sheets/DB) tutulmalı, son kullanma tarihi ve e-posta başına kullanım sınırı `LockService` altında atomik olarak denetlenip işaretlenmelidir.

### Madde 8 — Kayıt Sırasında Rol Yükseltme (Geçerli Değil)
Üyelik sistemi yoktur. İleride üyelik eklenirse istemciden gelen `rol` / `yetki` alanları yok sayılır, sunucuda her yeni hesap sabit `musteri` rolüyle açılır.

### Madde 10 — Prompt Injection (Geçerli Değil)
Canlı sistemde LLM çağrısı yoktur. İleride müşteri notu veya BOM içeriği bir LangGraph/LLM ajanına aktarılırsa: kullanıcı içeriği açıkça `<guvenilmez_veri>` sınırlarıyla etiketlenir, ajana Drive/Mail/Sheets yazma yetkisi verilmez ve insan onayı olmadan hiçbir dış işlem tetiklenmez.

---

## Genel Risk Özeti ve Kalan Platform Riskleri

- **Kritik / Yüksek açık:** **0** (tüm 10 otomatik güvenlik testi geçti).
- **Kalan / Kabul Edilen Platform Sınırları:**
  1. **Google Apps Script HTTP durum kodu davranışı:** `ContentService` tüm JSON yanıtlarını HTTP başlığında `200 OK` olarak döner; gerçek hata kodu gövdede `durum_kodu` (`400`, `403`, `404`, `429`, `500`) ve `hata_kodu` alanlarıyla taşınır.
  2. **Apps Script istemci IP'si sağlamaz:** Hız sınırı Turnstile + e-posta/sipariş no + genel saatlik `CacheService` sayaçlarıyla sağlanır. Çok sayıda farklı e-postayla gelen dağıtık spam saldırılarına karşı Cloudflare Turnstile ana kalkandır.
  3. **OAuth kapsamı (`drive` vs `drive.file`):** Elle oluşturulan `PCB_Siparisleri/` klasörüne `DriveApp.getFolderById` ile erişebilmek için `https://www.googleapis.com/auth/drive` kapsamı kullanılmıştır. İleride kapsamı `drive.file` seviyesine indirmek isterseniz klasör/tablo Drive REST API v3 üzerinden betikle oluşturulmalıdır.
  4. **Drive'daki arşivlerin açılması:** Sunucu Gerber/BOM arşivlerini **asla açmaz** (zip bombası koruması). Dosyaları kendi bilgisayarınızda açarken güncel antivirüs ve boyut/dosya sayısı kontrolü yapmanız önerilir.
  5. **Mevcut `app.js` (ürün vitrini):** Ana sayfadaki `app.js` yalnızca geliştiricinin statik `products-data.js` verisini çizmek için `innerHTML` kullanır; kullanıcı girdisi işlemediği için XSS oluşturmaz. Tüm kullanıcı girdisi işleyen yeni `assets/siparis.js` tamamen `textContent` kullanır.
