/**
 * Kapra Robotics — PCB Sipariş ve Takip Arka Ucu (Google Apps Script Web App)
 *
 * Dağıtım ayarları:
 * - Execute as: Me (USER_DEPLOYING)
 * - Who has access: Anyone (ANYONE_ANONYMOUS)
 *
 * Script Properties (kodda gizli değer tutulmaz):
 * - TURNSTILE_SECRET   : Cloudflare Turnstile gizli anahtarı
 * - DRIVE_KOK_KLASOR_ID: Google Drive'daki PCB_Siparisleri/ klasör kimliği
 * - SHEETS_TABLO_ID    : "Siparişler" Google Sheets kimliği
 * - BILDIRIM_EPOSTA    : Yeni sipariş bildirimi gidecek sahip e-postası
 * - IZINLI_ALAN_ADI    : (Opsiyonel) Turnstile hostname doğrulaması, örn. tekcanyilmaz42-gif.github.io
 *
 * GÜVENLİK KURALI:
 * Bu Web App'te yönetici işlemi (durum değiştirme, listeleme, silme) YOKTUR.
 * Yalnız "siparis_olustur" ve "siparis_sorgula" işlemleri kabul edilir.
 */

const TABLO_SAYFA_ADI = "Siparişler";
const TABLO_BASLIKLARI = [
  "Sipariş No",
  "Tarih",
  "Ad Soyad",
  "E-posta",
  "Telefon",
  "Firma",
  "Seçenekler (JSON)",
  "Sunucu Fiyatı",
  "Drive Klasör Bağlantısı",
  "Durum",
  "Not",
  "Takip Anahtarı Özeti (SHA-256)"
];

/**
 * Standart JSON yanıt yardımcısı. İç hata ayrıntısı asla sızdırılmaz.
 */
function jsonYanit(ok, hataKodu, mesaj, veri, durumKodu) {
  const govde = {
    ok: Boolean(ok),
    durum_kodu: durumKodu || (ok ? 200 : 400),
    hata_kodu: hataKodu || null,
    mesaj: String(mesaj || ""),
    veri: veri !== undefined ? veri : null
  };
  return ContentService.createTextOutput(JSON.stringify(govde)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * GET istekleri: Hassas veri (takip anahtarı, e-posta, dosya) URL'den alınmaz.
 * Bilinmeyen veya GET üzerinden gönderilen tüm işlemler 400 hata koduyla reddedilir.
 */
function doGet(e) {
  const islem = e && e.parameter && typeof e.parameter.islem === "string" ? e.parameter.islem : "";
  if (islem !== "siparis_olustur" && islem !== "siparis_sorgula") {
    return jsonYanit(false, "GECERSIZ_ISLEM", "Bilinmeyen veya izin verilmeyen işlem.", null, 400);
  }
  return jsonYanit(
    false,
    "YONTEM_DESTEKLENMIYOR",
    "Bu işlem güvenlik gereği yalnız POST ile gönderilebilir.",
    null,
    405
  );
}

/**
 * POST istekleri: Yalnız izin verilen "siparis_olustur" ve "siparis_sorgula" işlemlerini yönlendirir.
 * CORS ön kontrolünden kaçınmak için Content-Type: text/plain;charset=utf-8 ile JSON gövde alır.
 */
function doPost(e) {
  if (!e || !e.postData || typeof e.postData.contents !== "string") {
    return jsonYanit(false, "BOS_ISTEK", "İstek gövdesi bulunamadı.", null, 400);
  }

  // Çok büyük ham JSON gövdesini ayrıştırmadan reddet (~56 MB üst sınır)
  if (e.postData.contents.length > 56 * 1024 * 1024) {
    return jsonYanit(false, "ISTEK_COK_BUYUK", "İstek boyutu izin verilen sınırı aşıyor.", null, 413);
  }

  let istek;
  try {
    istek = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonYanit(false, "GECERSIZ_JSON", "İstek geçerli JSON biçiminde değil.", null, 400);
  }

  if (!istek || typeof istek !== "object" || Array.isArray(istek)) {
    return jsonYanit(false, "GECERSIZ_JSON", "İstek nesnesi geçersiz.", null, 400);
  }

  // Yalnız 2 izinli işlem — yönetim/silme/listeleme/durum güncelleme rotası kesinlikle yok
  if (istek.islem === "siparis_olustur") {
    return siparisOlusturIsleyici(istek);
  }
  if (istek.islem === "siparis_sorgula") {
    return siparisSorgulaIsleyici(istek);
  }

  return jsonYanit(false, "GECERSIZ_ISLEM", "Bilinmeyen veya izin verilmeyen işlem.", null, 400);
}

/**
 * "Siparişler" sayfasını açar; ilk kullanımda başlık satırını otomatik oluşturur.
 */
function siparisSayfasiniGetir() {
  const tabloId = PropertiesService.getScriptProperties().getProperty("SHEETS_TABLO_ID");
  if (!tabloId) {
    throw new Error("SHEETS_TABLO_ID eksik");
  }
  const kitap = SpreadsheetApp.openById(tabloId);
  let sayfa = kitap.getSheetByName(TABLO_SAYFA_ADI);
  if (!sayfa) {
    sayfa = kitap.insertSheet(TABLO_SAYFA_ADI);
  }
  if (sayfa.getLastRow() === 0) {
    sayfa.appendRow(TABLO_BASLIKLARI);
    sayfa.setFrozenRows(1);
  }
  return sayfa;
}

/**
 * Yeni PCB siparişi oluşturur: Turnstile -> girdi/dosya doğrulama -> kilit -> hız sınırı ->
 * sunucu fiyat hesabı -> özel Drive klasörü -> Sheets kaydı -> e-posta bildirimleri.
 */
function siparisOlusturIsleyici(istek) {
  // 1. Cloudflare Turnstile doğrulaması
  const tsKontrol = turnstileDogrula(istek.turnstile_token);
  if (!tsKontrol.gecerli) {
    return jsonYanit(false, "TURNSTILE_BASARISIZ", tsKontrol.hata, null, 403);
  }

  // 2. Tüm PCB, müşteri, onay ve dosya girdilerinin sıkı doğrulanması
  const dizgiAktif = SISTEM_AYARLARI.DIZGI_MODU === "VAR";
  const dogrulama = siparisYukunuDogrula(istek, dizgiAktif);
  if (!dogrulama.gecerli) {
    return jsonYanit(false, dogrulama.hata_kodu, dogrulama.hata, null, 400);
  }

  const ozellikler = PropertiesService.getScriptProperties();
  const kokKlasorId = ozellikler.getProperty("DRIVE_KOK_KLASOR_ID");
  const bildirimEposta = ozellikler.getProperty("BILDIRIM_EPOSTA");
  if (!kokKlasorId || !bildirimEposta) {
    return jsonYanit(false, "SUNUCU_YAPILANDIRMA", "Sistem yapılandırması eksik.", null, 500);
  }

  // 3. Kesin fiyatı yalnız sunucuda hesapla (istemci fiyatını tamamen yok say)
  const fiyatSonuc = sunucuFiyatiHesapla(dogrulama.pcb);

  // 4. Eşzamanlı yazım ve hız sınırı koruması için betik kilidi al
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(15000)) {
    return jsonYanit(false, "SISTEM_MESGUL", "Sistem şu an yoğun. Lütfen birkaç saniye sonra tekrar deneyin.", null, 503);
  }

  let siparisNo = "";
  let takipAnahtari = "";
  let klasorUrl = "";

  try {
    const onbellek = CacheService.getScriptCache();

    // Hız sınırı: e-posta başına saatlik ve genel saatlik limit
    const epostaAnahtari = "rl_ep_" + sha256Hex(dogrulama.musteri.eposta).slice(0, 20);
    const epostaLimit = hizSiniriKontrolEt(
      onbellek,
      epostaAnahtari,
      GUVENLIK_SABITLERI.EPOSTA_SAATLIK_LIMIT,
      3600
    );
    if (!epostaLimit.izinli) {
      return jsonYanit(
        false,
        "HIZ_SINIRI",
        "Çok fazla sipariş isteği gönderildi. Lütfen bir saat sonra tekrar deneyin.",
        null,
        429
      );
    }

    const genelLimit = hizSiniriKontrolEt(
      onbellek,
      "rl_global_order",
      GUVENLIK_SABITLERI.GENEL_SAATLIK_LIMIT,
      3600
    );
    if (!genelLimit.izinli) {
      return jsonYanit(
        false,
        "HIZ_SINIRI",
        "Sistem genel saatlik sipariş sınırına ulaştı. Lütfen daha sonra tekrar deneyin.",
        null,
        429
      );
    }

    const simdi = new Date();
    const tarihMetni = Utilities.formatDate(simdi, "Europe/Istanbul", "yyyy-MM-dd HH:mm:ss");
    const kokKlasor = DriveApp.getFolderById(kokKlasorId);
    // Nadir rastgele çakışma olasılığına karşı benzersiz sipariş numarası garantisi
    for (let deneme = 0; deneme < 5; deneme++) {
      const aday = siparisNoUret(simdi);
      if (!kokKlasor.getFoldersByName(aday).hasNext()) {
        siparisNo = aday;
        break;
      }
    }
    if (!siparisNo) {
      throw new Error("Benzersiz sipariş numarası üretilemedi.");
    }
    takipAnahtari = takipAnahtariUret();
    const takipAnahtariOzeti = sha256Hex(takipAnahtari);

    // 5. Drive'da PCB_Siparisleri/<SIPARIS_NO>/ özel alt klasörü oluştur (asla paylaşma!)
    const siparisKlasoru = kokKlasor.createFolder(siparisNo);
    siparisKlasoru.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    klasorUrl = siparisKlasoru.getUrl();

    // 6. Dosyaları sunucunun belirlediği güvenli adlarla yaz (arşivler asla açılmaz!)
    const dosyaKayitlari = [];
    for (let i = 0; i < dogrulama.dosyalar.length; i++) {
      const d = dogrulama.dosyalar[i];
      const sunucuAdi = siparisNo + "_" + d.rol + d.uzanti;
      const blob = Utilities.newBlob(d.baytlar, d.mime, sunucuAdi);
      const driveDosya = siparisKlasoru.createFile(blob);
      driveDosya.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
      dosyaKayitlari.push({
        rol: d.rol,
        sunucu_adi: sunucuAdi,
        musteri_adi: d.orijinalAdTemiz,
        boyut_bayt: d.boyut
      });
    }

    // 7. Google Sheets'e güvenli hücrelerle kaydet (formül enjeksiyonuna karşı korumalı)
    const sayfa = siparisSayfasiniGetir();
    const seceneklerJson = JSON.stringify({
      pcb: dogrulama.pcb,
      sehir: dogrulama.musteri.sehir,
      dosyalar: dosyaKayitlari,
      fiyat_modu: fiyatSonuc.mod
    });

    const satir = [
      tabloHucreGuvenli(siparisNo),
      tabloHucreGuvenli(tarihMetni),
      tabloHucreGuvenli(dogrulama.musteri.ad_soyad),
      tabloHucreGuvenli(dogrulama.musteri.eposta),
      tabloHucreGuvenli(dogrulama.musteri.telefon),
      tabloHucreGuvenli(dogrulama.musteri.firma),
      tabloHucreGuvenli(seceneklerJson),
      tabloHucreGuvenli(fiyatSonuc.etiket),
      klasorUrl,
      "Alındı",
      tabloHucreGuvenli(dogrulama.pcb.not),
      takipAnahtariOzeti
    ];
    sayfa.appendRow(satir);
    SpreadsheetApp.flush();
  } catch (err) {
    // İç ayrıntıyı yalnız Apps Script günlüklerine yaz, kullanıcıya sızdırma
    console.error("Sipariş kayıt hatası:", err && err.message ? err.message : err);
    return jsonYanit(
      false,
      "KAYIT_HATASI",
      "Siparişiniz kaydedilirken geçici bir hata oluştu. Lütfen tekrar deneyin.",
      null,
      500
    );
  } finally {
    kilit.releaseLock();
  }

  // 8. E-posta bildirimleri (kilit dışında gönderilir; e-posta hatası siparişi iptal etmez)
  try {
    sahibeBildirimGonder(bildirimEposta, siparisNo, dogrulama, fiyatSonuc, klasorUrl);
    musteriyeOnayGonder(dogrulama.musteri.eposta, siparisNo, takipAnahtari, dogrulama.pcb, fiyatSonuc);
  } catch (mailErr) {
    console.error("E-posta gönderim uyarısı:", mailErr && mailErr.message ? mailErr.message : mailErr);
  }

  // Müşteriye ASLA Drive bağlantısı veya takip özeti döndürülmez
  return jsonYanit(
    true,
    null,
    "Siparişiniz alındı. Sipariş numaranızı ve takip anahtarınızı saklayın.",
    {
      siparis_no: siparisNo,
      takip_anahtari: takipAnahtari,
      durum: "Alındı",
      fiyat_modu: fiyatSonuc.mod,
      sunucu_fiyati: fiyatSonuc.etiket,
      tutar: fiyatSonuc.tutar,
      para_birimi: fiyatSonuc.para_birimi
    },
    200
  );
}

/**
 * Sipariş takip sorgusu: sipariş no + e-posta + takip anahtarı üçlüsünü sabit zamanlı doğrular.
 * Drive bağlantısı ve diğer müşterilerin kayıtları asla döndürülmez.
 */
function siparisSorgulaIsleyici(istek) {
  // 1. Turnstile doğrulaması
  const tsKontrol = turnstileDogrula(istek.turnstile_token);
  if (!tsKontrol.gecerli) {
    return jsonYanit(false, "TURNSTILE_BASARISIZ", tsKontrol.hata, null, 403);
  }

  const siparisNo = duzMetinDogrula(istek.siparis_no, 10, 32);
  const epostaHam = duzMetinDogrula(istek.eposta, 5, 160);
  const takipAnahtari = duzMetinDogrula(istek.takip_anahtari, 16, 64);

  if (
    !siparisNo ||
    !GUVENLIK_SABITLERI.SIPARIS_NO_DESEN.test(siparisNo.toUpperCase()) ||
    !epostaHam ||
    !GUVENLIK_SABITLERI.EPOSTA_DESEN.test(epostaHam) ||
    !takipAnahtari
  ) {
    return jsonYanit(false, "GECERSIZ_BILGI", "Sipariş bilgileri doğrulanamadı.", null, 400);
  }

  const normSiparisNo = siparisNo.toUpperCase();
  const normEposta = epostaHam.toLowerCase();
  const girilenOzet = sha256Hex(takipAnahtari.toUpperCase());

  // 2. Eşzamanlı kaba kuvvet yarışını (race condition) önlemek için kilit altında sayaç ve sorgu
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(10000)) {
    return jsonYanit(false, "SISTEM_MESGUL", "Sistem şu an yoğun. Lütfen birkaç saniye sonra tekrar deneyin.", null, 503);
  }

  try {
    const onbellek = CacheService.getScriptCache();

    // Genel saatlik takip sorgu hız sınırı
    const genelSorguLimit = hizSiniriKontrolEt(
      onbellek,
      "rl_global_track",
      GUVENLIK_SABITLERI.TAKIP_GENEL_SAATLIK_LIMIT,
      3600
    );
    if (!genelSorguLimit.izinli) {
      return jsonYanit(false, "HIZ_SINIRI", "Sorgulama yoğunluğu aşıldı. Lütfen daha sonra tekrar deneyin.", null, 429);
    }

    // Sipariş no başına kaba kuvvet kilidi kontrolü (5 hata -> 15 dk kilit)
    if (takipKilitliMi(onbellek, normSiparisNo)) {
      return jsonYanit(
        false,
        "GECICI_KILIT",
        "Çok fazla başarısız deneme yapıldı. Lütfen 15 dakika sonra tekrar deneyin.",
        null,
        429
      );
    }

    const sayfa = siparisSayfasiniGetir();
    const tumDegerler = sayfa.getDataRange().getValues();
    let eslesenSatir = null;

    // 1. satır başlık; ham arama sorgusu yok, tüm satırlar bellekte sabit zamanlı taranır
    for (let i = 1; i < tumDegerler.length; i++) {
      const satir = tumDegerler[i];
      const satirSiparisNo = String(satir[0] || "").trim().toUpperCase();
      const satirEposta = String(satir[3] || "").trim().toLowerCase();
      const satirOzet = String(satir[11] || "").trim().toLowerCase();

      const noEsit = sabitZamanliEsitMi(satirSiparisNo, normSiparisNo);
      const epostaEsit = sabitZamanliEsitMi(satirEposta, normEposta);
      const ozetEsit = sabitZamanliEsitMi(satirOzet, girilenOzet);

      if (noEsit && epostaEsit && ozetEsit) {
        eslesenSatir = satir;
      }
    }

    if (!eslesenSatir) {
      const hataDurum = takipHatasiKaydet(onbellek, normSiparisNo);
      if (hataDurum.kilitlendi) {
        return jsonYanit(
          false,
          "GECICI_KILIT",
          "Çok fazla başarısız deneme yapıldı. Bu sipariş sorgusu 15 dakika kilitlendi.",
          null,
          429
        );
      }
      return jsonYanit(false, "DOGRULAMA_BASARISIZ", "Sipariş bilgileri doğrulanamadı.", null, 404);
    }

    takipHatasiniTemizle(onbellek, normSiparisNo);

    // Yalnız müşterinin görmesi gereken güvenli alanları döndür (Drive bağlantısı ve hash YOK!)
    let ozetPcb = null;
    try {
      const parcalanan = JSON.parse(String(eslesenSatir[6] || "{}"));
      if (parcalanan && parcalanan.pcb) {
        ozetPcb = {
          katman: parcalanan.pcb.katman,
          adet: parcalanan.pcb.adet,
          en_mm: parcalanan.pcb.en_mm,
          boy_mm: parcalanan.pcb.boy_mm,
          kalinlik_mm: parcalanan.pcb.kalinlik_mm,
          lehim_maskesi: parcalanan.pcb.lehim_maskesi,
          yuzey_kaplama: parcalanan.pcb.yuzey_kaplama,
          bakir_oz: parcalanan.pcb.bakir_oz,
          dizgi_isteniyor: Boolean(parcalanan.pcb.dizgi_isteniyor)
        };
      }
    } catch (e) {
      ozetPcb = null;
    }

    return jsonYanit(true, null, "Sipariş durumu getirildi.", {
      siparis_no: String(eslesenSatir[0] || ""),
      tarih: String(eslesenSatir[1] || ""),
      ad_soyad: String(eslesenSatir[2] || ""),
      sunucu_fiyati: String(eslesenSatir[7] || ""),
      durum: String(eslesenSatir[9] || "Alındı"),
      pcb: ozetPcb
    }, 200);
  } catch (err) {
    console.error("Sipariş sorgu hatası:", err && err.message ? err.message : err);
    return jsonYanit(false, "SORGU_HATASI", "Sorgulama sırasında geçici bir hata oluştu.", null, 500);
  } finally {
    kilit.releaseLock();
  }
}

/**
 * Sahibe yeni sipariş e-postası gönderir (HTML kaçışlamalı + özel Drive bağlantısı).
 */
function sahibeBildirimGonder(alici, siparisNo, dogrulama, fiyatSonuc, klasorUrl) {
  const m = dogrulama.musteri;
  const p = dogrulama.pcb;
  const konu = epostaKonuTemizle("[Kapra PCB] Yeni Sipariş: " + siparisNo);
  const html =
    '<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;max-width:600px;color:#1d1d1f">' +
    "<h2>Yeni PCB Siparişi: " + htmlKacisla(siparisNo) + "</h2>" +
    "<p><strong>Müşteri:</strong> " + htmlKacisla(m.ad_soyad) + " (" + htmlKacisla(m.eposta) + ")</p>" +
    "<p><strong>Telefon:</strong> " + htmlKacisla(m.telefon) + " | <strong>Şehir:</strong> " + htmlKacisla(m.sehir) + "</p>" +
    (m.firma ? "<p><strong>Firma:</strong> " + htmlKacisla(m.firma) + "</p>" : "") +
    "<hr>" +
    "<p><strong>Özellikler:</strong> " +
    htmlKacisla(p.katman) + " katman, " +
    htmlKacisla(p.adet) + " adet, " +
    htmlKacisla(p.en_mm) + "×" + htmlKacisla(p.boy_mm) + " mm, " +
    htmlKacisla(p.kalinlik_mm) + " mm, " +
    htmlKacisla(p.lehim_maskesi) + " / " + htmlKacisla(p.silk_rengi) + ", " +
    htmlKacisla(p.yuzey_kaplama) + ", " + htmlKacisla(p.bakir_oz) + " oz, " +
    "Empedans: " + (p.empedans_kontrolu ? "Evet" : "Hayır") + ", " +
    "Dizgi: " + (p.dizgi_isteniyor ? "Var" : "Yok") + "</p>" +
    "<p><strong>Sunucu Fiyatı:</strong> " + htmlKacisla(fiyatSonuc.etiket) + "</p>" +
    (p.not ? "<p><strong>Müşteri Notu:</strong> " + htmlKacisla(p.not) + "</p>" : "") +
    '<p><a href="' + htmlKacisla(klasorUrl) + '">Google Drive Sipariş Klasörünü Aç (Özel)</a></p>' +
    "</div>";

  MailApp.sendEmail({
    to: alici,
    subject: konu,
    htmlBody: html
  });
}

/**
 * Müşteriye onay e-postası gönderir (sipariş no + takip anahtarı; Drive bağlantısı YOK).
 */
function musteriyeOnayGonder(alici, siparisNo, takipAnahtari, pcb, fiyatSonuc) {
  const konu = epostaKonuTemizle("Kapra Robotics — Siparişiniz Alındı (" + siparisNo + ")");
  const html =
    '<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;max-width:600px;color:#1d1d1f">' +
    "<h2>Siparişiniz Alındı</h2>" +
    "<p>Kapra Robotics PCB üretim talebiniz başarıyla kaydedildi.</p>" +
    "<p><strong>Sipariş Numarası:</strong> " + htmlKacisla(siparisNo) + "<br>" +
    "<strong>Takip Anahtarı:</strong> <code>" + htmlKacisla(takipAnahtari) + "</code><br>" +
    "<strong>Durum:</strong> Alındı<br>" +
    "<strong>Hesaplanan Tutar:</strong> " + htmlKacisla(fiyatSonuc.etiket) + "</p>" +
    "<p><strong>Özet:</strong> " +
    htmlKacisla(pcb.katman) + " katman · " +
    htmlKacisla(pcb.adet) + " adet · " +
    htmlKacisla(pcb.en_mm) + "×" + htmlKacisla(pcb.boy_mm) + " mm</p>" +
    "<p>Sipariş durumunuzu takip sayfasından sipariş numaranız, e-posta adresiniz ve takip anahtarınızla sorgulayabilirsiniz.</p>" +
    "</div>";

  MailApp.sendEmail({
    to: alici,
    subject: konu,
    htmlBody: html
  });
}

/**
 * Yalnız Google Sheets'e yetkili kurulan onEdit tetikleyicisi (Web App'ten çağrılamaz!).
 * Sahip, "Siparişler" tablosundaki Durum sütununu (10. sütun) güncellediğinde müşteriye e-posta atar.
 */
function durumDegisinceBildir(e) {
  if (!e || !e.range) return;
  const sayfa = e.range.getSheet();
  if (sayfa.getName() !== TABLO_SAYFA_ADI) return;

  const satirNo = e.range.getRow();
  const sutunNo = e.range.getColumn();
  // Başlık satırı değil ve yalnız 10. sütun (Durum) tek hücre düzenlendiyse
  if (satirNo <= 1 || sutunNo !== 10 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) {
    return;
  }

  const yeniDurum = String(e.value || "").trim();
  if (GUVENLIK_SABITLERI.IZINLI_DURUMLAR.indexOf(yeniDurum) === -1) {
    return;
  }

  const satirDegerleri = sayfa.getRange(satirNo, 1, 1, 10).getValues()[0];
  const siparisNo = String(satirDegerleri[0] || "").trim();
  const adSoyad = String(satirDegerleri[2] || "").trim();
  const musteriEposta = String(satirDegerleri[3] || "").trim();
  const sunucuFiyati = String(satirDegerleri[7] || "").trim();

  if (!siparisNo || !GUVENLIK_SABITLERI.EPOSTA_DESEN.test(musteriEposta)) {
    return;
  }

  const konu = epostaKonuTemizle("Kapra Robotics — Sipariş Durumu Güncellendi (" + siparisNo + ")");
  const html =
    '<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;max-width:600px;color:#1d1d1f">' +
    "<h2>Sipariş Durumu Güncellendi</h2>" +
    "<p>Merhaba " + htmlKacisla(adSoyad) + ",</p>" +
    "<p><strong>" + htmlKacisla(siparisNo) + "</strong> numaralı PCB siparişinizin güncel durumu: " +
    "<strong>" + htmlKacisla(yeniDurum) + "</strong></p>" +
    "<p><strong>Kayıtlı Tutar / Teklif:</strong> " + htmlKacisla(sunucuFiyati) + "</p>" +
    "<p>Ayrıntıları her zaman sipariş takip sayfamızdan kontrol edebilirsiniz.</p>" +
    "</div>";

  MailApp.sendEmail({
    to: musteriEposta,
    subject: konu,
    htmlBody: html
  });
}

/**
 * Kurulum sırasında sahip tarafından Apps Script düzenleyicisinden BİR KEZ çalıştırılır.
 * "Siparişler" tablosuna yetkili durum değişiklik tetikleyicisini kurar.
 */
function tetikleyiciKur() {
  const tabloId = PropertiesService.getScriptProperties().getProperty("SHEETS_TABLO_ID");
  if (!tabloId) {
    throw new Error("Önce Script Properties içinde SHEETS_TABLO_ID değerini tanımlayın.");
  }
  const mevcutlar = ScriptApp.getProjectTriggers();
  for (let i = 0; i < mevcutlar.length; i++) {
    if (mevcutlar[i].getHandlerFunction() === "durumDegisinceBildir") {
      ScriptApp.deleteTrigger(mevcutlar[i]);
    }
  }
  ScriptApp.newTrigger("durumDegisinceBildir")
    .forSpreadsheet(tabloId)
    .onEdit()
    .create();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    TABLO_SAYFA_ADI,
    TABLO_BASLIKLARI,
    doGet,
    doPost
  };
}
