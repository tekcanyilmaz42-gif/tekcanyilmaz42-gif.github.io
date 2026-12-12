# Kapra Robotics — PCB Sipariş Sistemi Kurulum Rehberi

Bu rehber, mevcut statik GitHub Pages sitenizi (`https://tekcanyilmaz42-gif.github.io/`) bilgisayarınıza bağımlı olmadan 7/24 çalışan, ücretsiz ve güvenli bir PCB üretim sipariş sistemine dönüştürmek için gereken tek seferlik kurulum adımlarını içerir.

> **Başlangıç Varsayılanları (gerekirse değiştirin):**
> - `FIYAT_MODU = "OTOMATIK"` (`apps-script/Fiyat.gs` ve `assets/siparis.js`) — `"TEKLIF"` yaparsanız anlık fiyat yerine manuel teklif akışı çalışır.
> - `DIZGI_MODU = "VAR"` (`apps-script/Fiyat.gs` ve `assets/siparis.js`) — `"YOK"` yaparsanız BOM/CPL dizgi alanları kapanır.
> - `ODEME_MODU = "YOK"` — sitede ödeme alınmaz.

---

## Adım 1 — Google Drive Klasörünü Oluşturma
1. [Google Drive](https://drive.google.com/) hesabınıza girin.
2. Kök dizinde **`PCB_Siparisleri`** adında yeni bir klasör oluşturun.
3. Klasörü **kesinlikle paylaşmayın** (varsayılan *Kısıtlı / Yalnız ben* durumunda kalsın).
4. Klasörü açın ve tarayıcı adres çubuğundaki kimliği (ID) kopyalayın:
   - Örnek adres: `https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz`
   - Kopyalanacak `DRIVE_KOK_KLASOR_ID`: `1AbCdEfGhIjKlMnOpQrStUvWxYz`

---

## Adım 2 — Google Sheets "Siparişler" Tablosunu Oluşturma
1. [Google Sheets](https://sheets.google.com/) üzerinde yeni bir tablo oluşturun (ör. `Kapra_PCB_Siparisleri`).
2. Alt sekme adını **`Siparişler`** yapın. *(İlk siparişte 12 başlık sütunu otomatik eklenir; dilerseniz 1. satıra kendiniz de yazabilirsiniz: `Sipariş No`, `Tarih`, `Ad Soyad`, `E-posta`, `Telefon`, `Firma`, `Seçenekler (JSON)`, `Sunucu Fiyatı`, `Drive Klasör Bağlantısı`, `Durum`, `Not`, `Takip Anahtarı Özeti (SHA-256)`.)*
3. Tabloyu **kesinlikle herkese açmayın** (*Kısıtlı* kalsın).
4. Adres çubuğundaki tablo kimliğini kopyalayın:
   - Örnek adres: `https://docs.google.com/spreadsheets/d/1XyZ.../edit`
   - Kopyalanacak `SHEETS_TABLO_ID`: `1XyZ...`

---

## Adım 3 — Cloudflare Turnstile Anahtarlarını Alma (Ücretsiz)
1. [Cloudflare Dashboard → Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile) sayfasına girin ve **Add Widget** butonuna basın.
2. **Hostnames** kısmına canlı alan adınızı ekleyin: `tekcanyilmaz42-gif.github.io` *(yerel test için ayrıca `localhost` ve `127.0.0.1` ekleyebilirsiniz)*.
3. Widget modu olarak **Managed** seçip oluşturun.
4. Size verilen iki anahtarı not alın:
   - **Site Key** (herkese açık): ön yüzde `assets/siparis.js` içine yazılır.
   - **Secret Key** (GİZLİ): **yalnız** Apps Script → Script Properties içine yazılır, asla GitHub'a konmaz!

---

## Adım 4 — Google Apps Script Projesini Kurma ve Script Properties Doldurma
1. [script.google.com](https://script.google.com/) adresine girip **Yeni proje** oluşturun (ör. `Kapra_PCB_Siparis_Backend`).
2. Sol menüden **Proje Ayarları (⚙️)** sayfasını açın:
   - **"appsscript.json" manifest dosyasını düzenleyicide göster** kutusunu işaretleyin.
   - Aşağıdaki **Komut Dosyası Özellikleri (Script Properties)** bölümünden şu 5 özelliği ekleyin:

| Özellik Adı | Değer |
|---|---|
| `TURNSTILE_SECRET` | Cloudflare Turnstile **Secret Key** |
| `DRIVE_KOK_KLASOR_ID` | Adım 1'deki `PCB_Siparisleri` klasör ID'si |
| `SHEETS_TABLO_ID` | Adım 2'deki Google Sheets ID'si |
| `BILDIRIM_EPOSTA` | Yeni sipariş bildirimi alacağınız kendi e-posta adresiniz |
| `IZINLI_ALAN_ADI` | `tekcanyilmaz42-gif.github.io` *(yerel test sırasında boş bırakabilir, canlıya geçince doldurabilirsiniz)* |

3. Düzenleyiciye dönün ve şu 4 dosyayı bu depodaki `apps-script/` klasöründen birebir kopyalayın:
   - `appsscript.json`
   - `Code.gs`
   - `Fiyat.gs`
   - `Guvenlik.gs`
4. Üst araç çubuğundan fonksiyon listesinde **`tetikleyiciKur`** fonksiyonunu seçip **Çalıştır** deyin.
   - Google sizden tek seferlik yetki onayı isteyecektir (*Gelişmiş → Projeye git → İzin ver*).
   - Bu işlem, Sheets tablosunda **Durum** sütununu (10. sütun) elle güncellediğinizde müşteriye otomatik e-posta gönderen yetkili tetikleyiciyi kurar.

---

## Adım 5 — Web App Olarak Dağıtma
1. Apps Script sağ üstten **Dağıt (Deploy) → Yeni dağıtım (New deployment)** seçin.
2. Tür olarak **Web uygulaması (Web app)** seçin:
   - **Açıklama:** `v1.0`
   - **Şu kullanıcı olarak yürüt (Execute as):** `Ben (Me)`
   - **Erişimi olanlar (Who has access):** `Herkes (Anyone)`
3. **Dağıt** butonuna tıklayın ve üretilen **Web uygulaması URL'sini** kopyalayın:
   - Biçim: `https://script.google.com/macros/s/AKfycb.../exec`

---

## Adım 6 — Ön Yüzü Yapılandırma ve GitHub Pages'e Yükleme
1. Depodaki `assets/siparis.js` dosyasının üstündeki `YAPILANDIRMA` bloğunda iki herkese açık alanı doldurun:
   - `WEB_APP_URL`: Adım 5'te kopyaladığınız `https://script.google.com/macros/s/.../exec` adresi
   - `TURNSTILE_SITE_KEY`: Adım 3'te aldığınız Cloudflare Turnstile **Site Key**
   - *(İsteğe bağlı)* `FIYAT_MODU` ve `DIZGI_MODU` değerlerinin `apps-script/Fiyat.gs` ile aynı olduğundan emin olun.
2. Değişiklikleri GitHub Pages deponuza gönderin:
   ```powershell
   git add index.html styles.css siparis.html takip.html assets/siparis.css assets/siparis.js .gitignore KURULUM.md GUVENLIK_DENETIMI.md TESTLER.md KVKK_AYDINLATMA_TASLAGI.md apps-script/
   git commit -m "PCB siparis ve takip sistemi eklendi"
   git push origin main
   ```
3. ~1 dakika içinde sayfalarınız yayına girer:
   - `https://tekcanyilmaz42-gif.github.io/siparis.html`
   - `https://tekcanyilmaz42-gif.github.io/takip.html`

---

## Adım 7 — Yeni Sürüm Dağıtma (Web App URL'sini Değiştirmeden!)
Apps Script kodunda (`Code.gs`, `Fiyat.gs`, `Guvenlik.gs`) ileride değişiklik yaptığınızda **Yeni dağıtım** açmayın (aksi hâlde URL değişir ve ön yüzü yeniden güncellemeniz gerekir). Bunun yerine:
1. Apps Script sağ üstten **Dağıt (Deploy) → Dağıtımları yönet (Manage deployments)** tıklayın.
2. Etkin Web App dağıtımının sağ üstündeki **Kalem (Düzenle)** simgesine basın.
3. **Sürüm (Version)** açılır listesinden **Yeni sürüm (New version)** seçip **Dağıt** deyin.
4. Mevcut `https://script.google.com/macros/s/.../exec` adresi **değişmeden** yeni kod anında canlıya geçer.

---

## Günlük Sipariş Yönetimi (Yönetim Paneli Olmadan)
- Yeni sipariş geldiğinde e-postanızda sipariş özeti + özel Drive klasörü bağlantısı bulunur.
- Drive klasöründeki Gerber/BOM/CPL dosyalarını inceleyin (arşivleri güvenilir makinede tarayarak açın).
- Google Sheets'teki **`Siparişler`** tablosunun **Durum (10. sütun)** hücresini şu izinli değerlerden birine güncelleyin:
  `Alındı`, `İnceleniyor`, `Teklif Gönderildi`, `Onaylandı`, `Üretimde`, `Kalite Kontrol`, `Kargoda`, `Tamamlandı`, `İptal`.
- Hücre değiştiği anda `durumDegisinceBildir` tetikleyicisi müşteriye güncel durumu e-posta ile otomatik bildirir.
