# Kapra Robotics — Güvenlik ve İşlevsel Test Senaryoları

## 1. Otomatik Güvenlik Test Paketi (Tek Komut)
Gerçek `apps-script/Guvenlik.gs`, `Fiyat.gs` ve `Code.gs` kodunu sahte Google Apps Script ortamında çalıştıran otomatik test paketini şu komutla çalıştırabilirsiniz:

```powershell
node scripts/test_guvenlik.js
```

Beklenen çıktı: **`TÜM GÜVENLİK TESTLERİ GEÇTİ (10/10)`**.

---

## 2. Canlı Web App Testleri (PowerShell ile)
Kurulum sonrası kendi Web App URL'nizi `$URL` değişkenine atayarak tüm saldırı senaryolarını canlı uçta doğrulayabilirsiniz:

```powershell
$URL = "https://script.google.com/macros/s/BURAYA_KENDI_DAGITIM_KIMLIGINIZ/exec"
```

### Test 1 — Bilinmeyen `islem` (Yönetici Rotası Denemesi)
```powershell
Invoke-RestMethod -Method Post -Uri $URL -ContentType "text/plain;charset=utf-8" -Body '{"islem":"durum_guncelle","siparis_no":"PCB-261212-ABCDE","durum":"Tamamlandı"}'
```
- **Beklenen:** `ok: false`, `hata_kodu: "GECERSIZ_ISLEM"`, `durum_kodu: 400`.

### Test 2 — Turnstile Token'ı Olmayan İstek
```powershell
Invoke-RestMethod -Method Post -Uri $URL -ContentType "text/plain;charset=utf-8" -Body '{"islem":"siparis_olustur","pcb":{"adet":10}}'
```
- **Beklenen:** `ok: false`, `hata_kodu: "TURNSTILE_BASARISIZ"`, `durum_kodu: 403`.

### Test 3 — Negatif, Kesirli ve Aşırı Adet (`-5`, `2.5`, `1e9`)
- **Elle (Tarayıcı):** `siparis.html` üzerinde DevTools ile `pcbAdet` değerini `-5`, `2.5` veya `1000000000` yapıp göndermeyi deneyin.
- **Otomatik (`T03`):** `-5`, `0`, `2.5`, `1001`, `1e9`, `"1e5"`, `NaN`, `Infinity`, `[10]`, `{a:1}`, `true` değerlerinin tamamı sunucuda `hata_kodu: "GECERSIZ_ADET"` ile reddedilir.

### Test 4 — Değiştirilmiş İstemci Fiyat Alanı
- **Senaryo:** İstek gövdesine `"fiyat": 0.01, "toplam": 1, "pcb": { "fiyat": -500, ... }` eklenerek gönderilir.
- **Beklenen (`T04`):** İstemci fiyatı tamamen yok sayılır; Sheets tablosuna, e-postaya ve JSON yanıtına yalnız `Fiyat.gs` tarafından hesaplanan gerçek sunucu tutarı yazılır.

### Test 5 — Yanlış Uzantı ve Sahte ZIP İmzası
- **Elle:** Bir `.txt` dosyasının adını `sahte.zip` yapıp `siparis.html`'de Gerber alanına seçin.
- **Beklenen:** Önce tarayıcı `Dosya geçerli bir ZIP/XLSX imzası taşımıyor` uyarısı verir; tarayıcı kontrolü atlatılsa bile sunucu `hata_kodu: "GECERSIZ_GERBER"` ile reddeder (`T05`). `.exe` / `.php` uzantıları da reddedilir.

### Test 6 — 26 MB Dosya (25 MB Sınırı)
- **Elle / Otomatik (`T06`):** 26 MB boyutunda bir `.zip` dosyası seçildiğinde hem istemci hem sunucu `25 MB sınırını aşıyor` hatasıyla reddeder. Toplamda 40 MB'ı aşan Gerber+BOM+CPL kombinasyonu `TOPLAM_BOYUT_ASIMI` ile reddedilir.

### Test 7 — Yanlış Takip Anahtarıyla 6 Deneme (Kaba Kuvvet Kilidi)
- **Elle (`takip.html`):** Geçerli bir sipariş no ve e-posta ile 6 kez art arda yanlış takip anahtarı girip sorgulayın.
- **Beklenen (`T08`):** İlk 4 deneme `DOGRULAMA_BASARISIZ` döner; **5. ve 6. denemede** `hata_kodu: "GECICI_KILIT"`, `durum_kodu: 429` ile 15 dakikalık kilit devreye girer. Doğru üçlüyle sorgulandığında yanıt Drive bağlantısı **içermez**.

### Test 8 — `<script>` İçeren Ad Alanı (XSS)
- **Elle:** Ad Soyad alanına `<script>alert(1)</script>` yazarak sipariş gönderin ve `takip.html` ile sorgulayın.
- **Beklenen (`T07`, `T10`):**
  - Hiçbir sayfada `alert(1)` çalışmaz (ön yüz yalnız `textContent` kullanır, CSP inline script'i engeller).
  - Gelen e-posta kaynağında `&lt;script&gt;alert(1)&lt;&#x2F;script&gt;` olarak kaçışlanmıştır.

### Test 9 — `=HYPERLINK(...)` İçeren Not Alanı (Formül / CSV Enjeksiyonu)
- **Elle:** Not alanına `=HYPERLINK("https://ornek.invalid","Tıkla")` yazıp sipariş gönderin.
- **Beklenen (`T07`):** Google Sheets hücresine `'=HYPERLINK(...)` biçiminde düz metin olarak yazılır; formül olarak **çalışmaz**.

### Test 10 — Dışarıya Açık `.env` ve `.git/config` Kontrolü
```powershell
foreach ($p in @("/.env", "/.git/config")) {
  try {
    $r = Invoke-WebRequest "https://tekcanyilmaz42-gif.github.io$p" -UseBasicParsing
    Write-Output "$p -> $($r.StatusCode)"
  } catch {
    Write-Output "$p -> $($_.Exception.Response.StatusCode.value__)"
  }
}
```
- **Beklenen:** Her iki adres de **`404`** döner *(bu denetimde canlı olarak 404 doğrulandı)*.
