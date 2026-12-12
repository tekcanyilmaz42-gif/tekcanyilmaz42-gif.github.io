# KVKK Aydınlatma Metni (TASLAK)

> **ÖNEMLİ HUKUKİ UYARI:** Bu belge yalnızca teknik kurulum için hazırlanmış bir **taslaktır**. Ticari faaliyete başlamadan ve gerçek müşterilerden kişisel veri toplamadan önce, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında **yetkili bir hukukçu tarafından incelenip onaylanmalıdır.**

---

## 1. Veri Sorumlusunun Kimliği
6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca kişisel verileriniz, veri sorumlusu sıfatıyla **Kapra Robotics** *(ticari unvan, vergi/MERSİS numarası, açık adres ve resmî iletişim e-postası hukukçu incelemesinde eklenecektir)* tarafından aşağıda açıklanan kapsamda işlenmektedir.

## 2. İşlenen Kişisel Veriler ve Teknik Dosyalar
PCB üretim teklifi ve sipariş takip süreçleri kapsamında aşağıdaki veriler işlenir:
- **Kimlik ve İletişim Bilgileri:** Ad soyad, e-posta adresi, telefon numarası, firma/kurum adı (opsiyonel), fatura/teslimat şehri.
- **Sipariş ve İşlem Güvenliği Bilgileri:** Sipariş numarası, sipariş tarihi, teknik PCB üretim parametreleri, üretim notu, takip anahtarının kriptografik özeti (SHA-256).
- **Teknik Tasarım Dosyaları:** Müşteri tarafından yüklenen Gerber arşivi ve (dizgi talep edildiyse) BOM / CPL dosyaları.

## 3. Kişisel Verilerin İşlenme Amaçları
Toplanan veriler yalnızca aşağıdaki amaçlarla sınırlı olarak işlenir:
1. PCB üretim ve/veya dizgi teklifinin hazırlanması, fiyatlandırılması ve imalat uygunluğunun incelenmesi,
2. Sipariş onayının ve üretim aşamalarının e-posta ile bildirilmesi,
3. Müşterinin yalnız kendi sipariş durumunu güvenli takip sayfasından sorgulayabilmesi,
4. İstenmeyen otomatik gönderim ve kötüye kullanımın (spam/bot) önlenmesi,
5. Mevzuattan doğan saklama ve bilgi verme yükümlülüklerinin yerine getirilmesi.

## 4. Verilerin Toplanma Yöntemi ve Hukuki Sebebi
Kişisel verileriniz, web sitemizdeki sipariş ve takip formları aracılığıyla elektronik ortamda; KVKK'nın 5. maddesinde belirtilen *"bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması"*, *"veri sorumlusunun meşru menfaatleri için veri işlenmesinin zorunlu olması"* ve açık rızanızın arandığı hallerde *"açık rıza"* hukuki sebeplerine dayanılarak işlenir.

## 5. Verilerin Saklanması ve Yurt Dışına Aktarım Bildirimi
- Yüklenen teknik dosyalar herkese kapalı, yalnızca veri sorumlusunun yetkili hesabının erişebildiği **Google Drive** alanında; sipariş kayıtları **Google Sheets** üzerinde saklanır.
- İnsan doğrulaması amacıyla **Cloudflare Turnstile** hizmeti kullanılmaktadır.
- Google LLC ve Cloudflare Inc. altyapıları yurt dışında bulunabildiğinden, KVKK'nın 9. maddesi uyarınca yurt dışına aktarım şartları (standart sözleşme / açık rıza / güncel Kurul kararları) yayına almadan önce hukukçu tarafından netleştirilmelidir.
- Teknik tasarım dosyaları, teklif/üretim sürecinin tamamlanmasından sonra *(belirlenecek saklama süresi — örn. 180 gün)* sonunda veya müşteri talebi üzerine silinir.

## 6. İlgili Kişinin KVKK Madde 11 Kapsamındaki Hakları
KVKK'nın 11. maddesi uyarınca veri sorumlusuna başvurarak:
- Kişisel verilerinizin işlenip işlenmediğini öğrenme ve bilgi talep etme,
- İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,
- Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme,
- KVKK'nın 7. maddesindeki şartlar çerçevesinde silinmesini veya yok edilmesini isteme,
- İşlemenin kanuna aykırı olması hâlinde zararın giderilmesini talep etme

haklarına sahipsiniz. Başvurularınızı veri sorumlusunun resmî iletişim e-posta adresine iletebilirsiniz.
