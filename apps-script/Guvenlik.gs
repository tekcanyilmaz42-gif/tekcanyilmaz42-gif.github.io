/**
 * Kapra Robotics — PCB Sipariş Sistemi: Güvenlik, Doğrulama ve Hız Sınırı Modülü
 * Tüm istemci girdileri güvenilmez kabul edilir; doğrulama ve temizleme yalnız burada yapılır.
 */

// Sınırlar ve izin listeleri (tek gerçek kaynak — istemci değerlerine güvenilmez)
const GUVENLIK_SABITLERI = Object.freeze({
  MAKS_DOSYA_BAYT: 25 * 1024 * 1024,       // Dosya başına en fazla 25 MB
  MAKS_TOPLAM_BAYT: 40 * 1024 * 1024,      // Sipariş başına toplam en fazla 40 MB
  MAKS_DOSYA_SAYISI: 3,                     // Gerber + (opsiyonel) BOM + CPL
  MAKS_BASE64_KARAKTER: 36 * 1024 * 1024,  // 25 MB'ın base64 üst sınırı (~33.3 MB + pay)
  IZINLI_KATMANLAR: [1, 2, 4, 6],
  IZINLI_KALINLIKLAR: [0.6, 0.8, 1.0, 1.2, 1.6, 2.0],
  IZINLI_LEHIM_MASKE: ["Yesil", "Siyah", "Mavi", "Kirmizi", "Beyaz", "Sari", "Mat Siyah"],
  IZINLI_SILK_RENK: ["Beyaz", "Siyah", "Yok"],
  IZINLI_YUZEY_KAPLAMA: ["HASL", "Kursunsuz HASL", "ENIG"],
  IZINLI_BAKIR_OZ: [1, 2],
  IZINLI_GERBER_UZANTI: [".zip", ".rar", ".7z"],
  IZINLI_BOM_UZANTI: [".csv", ".xlsx"],
  IZINLI_CPL_UZANTI: [".csv"],
  IZINLI_DURUMLAR: [
    "Alındı",
    "İnceleniyor",
    "Teklif Gönderildi",
    "Onaylandı",
    "Üretimde",
    "Kalite Kontrol",
    "Kargoda",
    "Tamamlandı",
    "İptal"
  ],
  EPOSTA_SAATLIK_LIMIT: 5,
  GENEL_SAATLIK_LIMIT: 60,
  TAKIP_GENEL_SAATLIK_LIMIT: 300,
  TAKIP_MAKS_HATA: 5,
  TAKIP_KILIT_SANIYE: 15 * 60,              // 15 dakika kilit
  SIPARIS_NO_DESEN: /^PCB-\d{6}-[A-HJ-NP-Z2-9]{5}$/,
  // Yerel bölüm alfanümerik başlamak zorundadır (formül tetikleyici =/+/-/@ başlangıcını da keser)
  EPOSTA_DESEN: /^[A-Za-z0-9][A-Za-z0-9._%+\-]{0,63}@[A-Za-z0-9](?:[A-Za-z0-9\-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9\-]{0,61}[A-Za-z0-9])?)+$/,
  TELEFON_DESEN: /^\+?[0-9\s\-()]{7,20}$/,
  ALFABE_KOD: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
});

/**
 * Sabit zamanlı metin karşılaştırması (zamanlama saldırısını önler).
 * Her zaman en uzun metnin sonuna kadar döner; erken çıkış yapmaz.
 */
function sabitZamanliEsitMi(a, b) {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const uzunlukA = a.length;
  const uzunlukB = b.length;
  const maks = Math.max(uzunlukA, uzunlukB);
  let fark = uzunlukA ^ uzunlukB;
  for (let i = 0; i < maks; i++) {
    const ca = i < uzunlukA ? a.charCodeAt(i) : 0;
    const cb = i < uzunlukB ? b.charCodeAt(i) : 0;
    fark |= ca ^ cb;
  }
  return fark === 0 && uzunlukA > 0;
}

/**
 * Verilen UTF-8 metnin küçük harfli SHA-256 hex özetini üretir.
 */
function sha256Hex(metin) {
  const hamBaytlar = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(metin),
    Utilities.Charset.UTF_8
  );
  return hamBaytlar
    .map(function (b) {
      const v = b < 0 ? b + 256 : b;
      return (v < 16 ? "0" : "") + v.toString(16);
    })
    .join("");
}

/**
 * Kriptografik olarak rastgele 128 bit takip anahtarı üretir (32 hex karakter).
 * İki bağımsız UUIDv4 değeri birleştirilip SHA-256 ile karıştırılarak tam 128 bit entropi sağlanır.
 */
function takipAnahtariUret() {
  const entropi = Utilities.getUuid() + "|" + Utilities.getUuid() + "|" + Date.now();
  return sha256Hex(entropi).slice(0, 32).toUpperCase();
}

/**
 * Tahmin edilemez, sıralı olmayan sipariş numarası üretir: PCB-YYMMDD-XXXXX
 */
function siparisNoUret(tarihNesnesi) {
  const simdi = tarihNesnesi || new Date();
  const tz = "Europe/Istanbul";
  const ymd =
    typeof Utilities !== "undefined" && Utilities.formatDate
      ? Utilities.formatDate(simdi, tz, "yyMMdd")
      : simdi.toISOString().slice(2, 10).replace(/-/g, "");

  const ozet = sha256Hex(Utilities.getUuid() + "|" + Utilities.getUuid());
  const alfabe = GUVENLIK_SABITLERI.ALFABE_KOD;
  let sonek = "";
  for (let i = 0; i < 5; i++) {
    const bayt = parseInt(ozet.slice(i * 2, i * 2 + 2), 16);
    sonek += alfabe.charAt(bayt % alfabe.length);
  }
  return "PCB-" + ymd + "-" + sonek;
}

/**
 * HTML e-posta gövdeleri için XSS/HTML enjeksiyonuna karşı tüm özel karakterleri kaçışlar.
 */
function htmlKacisla(deger) {
  if (deger === null || deger === undefined) {
    return "";
  }
  return String(deger)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Google Sheets / CSV formül enjeksiyonunu engeller.
 * Başında boşluk/kontrol karakteri olsa bile =, +, -, @, |, sekme veya yeni satır ile başlayan
 * metinlerin başına tek tırnak (') ekler; kontrol karakterlerini temizler.
 */
function tabloHucreGuvenli(deger) {
  if (deger === null || deger === undefined) {
    return "";
  }
  let metin = String(deger).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  const kirpilmis = metin.replace(/^[\s\uFEFF\xA0]+/, "");
  if (
    metin.length > 0 &&
    (/^[=+\-@|\t\r\n]/.test(metin) || /^[=+\-@|]/.test(kirpilmis))
  ) {
    return "'" + metin;
  }
  return metin;
}

/**
 * E-posta konu satırlarında CRLF başlık enjeksiyonunu engeller.
 */
function epostaKonuTemizle(metin) {
  return String(metin || "").replace(/[\r\n\u0000-\u001F\u007F]/g, " ").trim().slice(0, 180);
}

/**
 * Prototip kirletme anahtarlarını (__proto__, constructor, prototype) reddeder.
 */
function guvenliDuzNesneMi(nesne) {
  if (!nesne || typeof nesne !== "object" || Array.isArray(nesne)) {
    return false;
  }
  const anahtarlar = Object.keys(nesne);
  for (let i = 0; i < anahtarlar.length; i++) {
    if (anahtarlar[i] === "__proto__" || anahtarlar[i] === "constructor" || anahtarlar[i] === "prototype") {
      return false;
    }
  }
  return true;
}

/**
 * Müşterinin yüklediği dosya adını yalnız kayıt amaçlı temizler (yol geçişi ve özel karakter yok).
 * Drive'a yazarken bu ad KULLANILMAZ; sunucu kendi güvenli adını verir.
 */
function musteriDosyaAdiTemizle(hamAd) {
  if (typeof hamAd !== "string") {
    return "bilinmeyen";
  }
  let temiz = hamAd
    .replace(/\u0000/g, "")
    .replace(/\\/g, "/")
    .split("/")
    .pop();
  temiz = temiz.replace(/\.\.+/g, ".").replace(/[^A-Za-z0-9._\-]/g, "_");
  if (!temiz || temiz === "." || temiz === "..") {
    return "dosya";
  }
  return temiz.slice(0, 120);
}

/**
 * Uzantıyı güvenli biçimde küçük harfle çıkarır (çift uzantı / son nokta kontrolü dahil).
 */
function uzantiCikar(dosyaAdi) {
  if (typeof dosyaAdi !== "string") {
    return "";
  }
  const temiz = musteriDosyaAdiTemizle(dosyaAdi).replace(/\.+$/, "");
  const nokta = temiz.lastIndexOf(".");
  if (nokta <= 0 || nokta === temiz.length - 1) {
    return "";
  }
  return temiz.slice(nokta).toLowerCase();
}

/**
 * Bayt dizisinin beklenen uzantıya ait gerçek içerik imzasını (magic bytes) taşıyıp taşımadığını doğrular.
 * İstemcinin gönderdiği MIME türü tamamen yok sayılır.
 */
function sihirliBaytDogrula(baytlar, uzanti) {
  if (!baytlar || baytlar.length < 4) {
    return { gecerli: false, hata: "Dosya içeriği boş veya bozuk." };
  }

  // Apps Script byte dizisi -128..127 işaretli olabilir; 0..255 işaretsize çevir
  const u8 = function (i) {
    return baytlar[i] < 0 ? baytlar[i] + 256 : baytlar[i];
  };

  if (uzanti === ".zip" || uzanti === ".xlsx") {
    // ZIP / OOXML (XLSX) yerel dosya başlığı imzası: PK\x03\x04
    const zipImza =
      u8(0) === 0x50 && u8(1) === 0x4b && u8(2) === 0x03 && u8(3) === 0x04;
    if (!zipImza) {
      return { gecerli: false, hata: "Dosya imzası geçerli bir ZIP/XLSX arşivi değil." };
    }
    return { gecerli: true, mime: "application/octet-stream" };
  }

  if (uzanti === ".rar") {
    // RAR4 / RAR5 imzası: Rar! (52 61 72 21)
    const rarImza =
      u8(0) === 0x52 && u8(1) === 0x61 && u8(2) === 0x72 && u8(3) === 0x21;
    if (!rarImza) {
      return { gecerli: false, hata: "Dosya imzası geçerli bir RAR arşivi değil." };
    }
    return { gecerli: true, mime: "application/octet-stream" };
  }

  if (uzanti === ".7z") {
    // 7z imzası: 37 7A BC AF 27 1C
    if (baytlar.length < 6) {
      return { gecerli: false, hata: "Dosya imzası geçerli bir 7z arşivi değil." };
    }
    const yediZImza =
      u8(0) === 0x37 &&
      u8(1) === 0x7a &&
      u8(2) === 0xbc &&
      u8(3) === 0xaf &&
      u8(4) === 0x27 &&
      u8(5) === 0x1c;
    if (!yediZImza) {
      return { gecerli: false, hata: "Dosya imzası geçerli bir 7z arşivi değil." };
    }
    return { gecerli: true, mime: "application/octet-stream" };
  }

  if (uzanti === ".csv") {
    // CSV dosyası ikili çalıştırılabilir veya arşiv başlığı taşımamalı, null bayt içermemeli
    const kontrolUzunlugu = Math.min(baytlar.length, 8192);
    const ikiliBaslik =
      (u8(0) === 0x4d && u8(1) === 0x5a) || // MZ (EXE/DLL)
      (u8(0) === 0x7f && u8(1) === 0x45 && u8(2) === 0x4c && u8(3) === 0x46) || // ELF
      (u8(0) === 0x50 && u8(1) === 0x4b && u8(2) === 0x03 && u8(3) === 0x04) || // ZIP
      (u8(0) === 0x25 && u8(1) === 0x50 && u8(2) === 0x44 && u8(3) === 0x46); // PDF
    if (ikiliBaslik) {
      return { gecerli: false, hata: "CSV dosyası beklenmeyen ikili başlık içeriyor." };
    }
    for (let i = 0; i < kontrolUzunlugu; i++) {
      if (u8(i) === 0x00) {
        return { gecerli: false, hata: "CSV dosyası geçersiz ikili (null) bayt içeriyor." };
      }
    }
    return { gecerli: true, mime: "text/plain" };
  }

  return { gecerli: false, hata: "İzin verilmeyen dosya uzantısı." };
}

/**
 * Tek bir yükleme nesnesini (rol: gerber | bom | cpl) uzantı, base64 boyutu, çözülmüş bayt
 * boyutu ve içerik imzası yönünden doğrular.
 */
function dosyaDogrula(dosyaObj, rol, base64Cozucu) {
  if (!dosyaObj || typeof dosyaObj !== "object" || Array.isArray(dosyaObj)) {
    return { gecerli: false, hata: "Geçersiz dosya nesnesi (" + rol + ")." };
  }
  if (typeof dosyaObj.ad !== "string" || typeof dosyaObj.icerik_b64 !== "string") {
    return { gecerli: false, hata: "Dosya adı veya içeriği eksik (" + rol + ")." };
  }

  const uzanti = uzantiCikar(dosyaObj.ad);
  const izinliListe =
    rol === "gerber"
      ? GUVENLIK_SABITLERI.IZINLI_GERBER_UZANTI
      : rol === "bom"
      ? GUVENLIK_SABITLERI.IZINLI_BOM_UZANTI
      : GUVENLIK_SABITLERI.IZINLI_CPL_UZANTI;

  if (izinliListe.indexOf(uzanti) === -1) {
    return {
      gecerli: false,
      hata: rol.toUpperCase() + " için izin verilmeyen dosya uzantısı: " + (uzanti || "yok")
    };
  }

  // Base64 metin uzunluğunu çözmeden önce sınırla (bellek tükenmesi / DoS koruması)
  const b64 = dosyaObj.icerik_b64.trim();
  if (b64.length === 0 || b64.length > GUVENLIK_SABITLERI.MAKS_BASE64_KARAKTER) {
    return { gecerli: false, hata: "Dosya boyutu izin verilen 25 MB sınırını aşıyor." };
  }
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(b64)) {
    return { gecerli: false, hata: "Dosya içeriği geçerli base64 biçiminde değil." };
  }

  let baytlar;
  try {
    baytlar = base64Cozucu ? base64Cozucu(b64) : Utilities.base64Decode(b64);
  } catch (e) {
    return { gecerli: false, hata: "Dosya içeriği çözümlenemedi." };
  }

  if (!baytlar || baytlar.length === 0) {
    return { gecerli: false, hata: "Boş dosya yüklenemez." };
  }
  if (baytlar.length > GUVENLIK_SABITLERI.MAKS_DOSYA_BAYT) {
    return { gecerli: false, hata: "Dosya boyutu 25 MB sınırını aşıyor." };
  }

  const imzaSonuc = sihirliBaytDogrula(baytlar, uzanti);
  if (!imzaSonuc.gecerli) {
    return { gecerli: false, hata: imzaSonuc.hata };
  }

  return {
    gecerli: true,
    rol: rol,
    uzanti: uzanti,
    mime: imzaSonuc.mime,
    baytlar: baytlar,
    boyut: baytlar.length,
    orijinalAdTemiz: musteriDosyaAdiTemizle(dosyaObj.ad)
  };
}

/**
 * Katı tam sayı doğrulayıcısı (negatif, sıfır, kesirli, NaN, Infinity, nesne/dizi reddeder).
 */
function tamSayiAralikDogrula(deger, min, maks) {
  if (typeof deger === "boolean" || deger === null || typeof deger === "object") {
    return null;
  }
  if (typeof deger === "string") {
    if (!/^\d+$/.test(deger.trim())) {
      return null;
    }
    deger = Number(deger.trim());
  }
  if (typeof deger !== "number" || !Number.isFinite(deger) || !Number.isInteger(deger)) {
    return null;
  }
  if (deger < min || deger > maks) {
    return null;
  }
  return deger;
}

/**
 * Katı ondalık sayı doğrulayıcısı (bilimsel gösterim/NaN/Infinity/negatif reddeder).
 */
function ondalikAralikDogrula(deger, min, maks) {
  if (typeof deger === "boolean" || deger === null || typeof deger === "object") {
    return null;
  }
  if (typeof deger === "string") {
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(deger.trim())) {
      return null;
    }
    deger = Number(deger.trim().replace(",", "."));
  }
  if (typeof deger !== "number" || !Number.isFinite(deger)) {
    return null;
  }
  if (deger < min || deger > maks) {
    return null;
  }
  return Math.round(deger * 100) / 100;
}

/**
 * Katı düz metin doğrulayıcısı (dizi/nesne enjeksiyonunu engeller, uzunluk sınırlar).
 */
function duzMetinDogrula(deger, minUzunluk, maksUzunluk) {
  if (typeof deger !== "string") {
    return null;
  }
  const temiz = deger.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (temiz.length < minUzunluk || temiz.length > maksUzunluk) {
    return null;
  }
  return temiz;
}

/**
 * Sipariş oluşturma yükünün tamamını doğrular.
 * İstemciden gelen fiyat, rol veya durum alanları kesinlikle yok sayılır.
 */
function siparisYukunuDogrula(hamVeri, dizgiAktif, base64Cozucu) {
  if (!guvenliDuzNesneMi(hamVeri)) {
    return { gecerli: false, hata_kodu: "GECERSIZ_ISTEK", hata: "İstek gövdesi geçerli bir nesne değil." };
  }

  const pcb = hamVeri.pcb;
  const musteri = hamVeri.musteri;
  const onaylar = hamVeri.onaylar;
  const dosyalar = hamVeri.dosyalar;

  if (!guvenliDuzNesneMi(pcb)) {
    return { gecerli: false, hata_kodu: "GECERSIZ_PCB", hata: "PCB teknik özellikleri eksik." };
  }
  if (!guvenliDuzNesneMi(musteri)) {
    return { gecerli: false, hata_kodu: "GECERSIZ_MUSTERI", hata: "Müşteri bilgileri eksik." };
  }
  if (!guvenliDuzNesneMi(onaylar)) {
    return { gecerli: false, hata_kodu: "ONAY_EKSIK", hata: "Zorunlu onay alanları eksik." };
  }
  if (!guvenliDuzNesneMi(dosyalar)) {
    return { gecerli: false, hata_kodu: "DOSYA_EKSIK", hata: "Gerber dosyası zorunludur." };
  }

  // Onay kutuları kesin boolean true olmalı
  if (onaylar.kvkk_okundu !== true || onaylar.dosya_isleme_izni !== true) {
    return {
      gecerli: false,
      hata_kodu: "ONAY_GEREKLI",
      hata: "KVKK aydınlatma metni ve dosya işleme izni onaylanmalıdır."
    };
  }

  // PCB sayısal ve izin listesi kontrolleri
  const katman = tamSayiAralikDogrula(pcb.katman, 1, 6);
  if (katman === null || GUVENLIK_SABITLERI.IZINLI_KATMANLAR.indexOf(katman) === -1) {
    return { gecerli: false, hata_kodu: "GECERSIZ_KATMAN", hata: "Katman sayısı 1, 2, 4 veya 6 olmalıdır." };
  }

  const adet = tamSayiAralikDogrula(pcb.adet, 1, 1000);
  if (adet === null) {
    return { gecerli: false, hata_kodu: "GECERSIZ_ADET", hata: "Adet 1 ile 1000 arasında tam sayı olmalıdır." };
  }

  const enMm = ondalikAralikDogrula(pcb.en_mm, 5, 500);
  const boyMm = ondalikAralikDogrula(pcb.boy_mm, 5, 500);
  if (enMm === null || boyMm === null) {
    return { gecerli: false, hata_kodu: "GECERSIZ_BOYUT", hata: "En ve boy 5 ile 500 mm arasında olmalıdır." };
  }

  const kalinlikMm = ondalikAralikDogrula(pcb.kalinlik_mm, 0.6, 2.0);
  if (kalinlikMm === null || GUVENLIK_SABITLERI.IZINLI_KALINLIKLAR.indexOf(kalinlikMm) === -1) {
    return { gecerli: false, hata_kodu: "GECERSIZ_KALINLIK", hata: "Geçersiz kart kalınlığı." };
  }

  const lehimMaske = typeof pcb.lehim_maskesi === "string" ? pcb.lehim_maskesi.trim() : "";
  if (GUVENLIK_SABITLERI.IZINLI_LEHIM_MASKE.indexOf(lehimMaske) === -1) {
    return { gecerli: false, hata_kodu: "GECERSIZ_MASKE", hata: "Geçersiz lehim maskesi rengi." };
  }

  const silkRenk = typeof pcb.silk_rengi === "string" ? pcb.silk_rengi.trim() : "";
  if (GUVENLIK_SABITLERI.IZINLI_SILK_RENK.indexOf(silkRenk) === -1) {
    return { gecerli: false, hata_kodu: "GECERSIZ_SILK", hata: "Geçersiz serigrafi rengi." };
  }

  const yuzeyKaplama = typeof pcb.yuzey_kaplama === "string" ? pcb.yuzey_kaplama.trim() : "";
  if (GUVENLIK_SABITLERI.IZINLI_YUZEY_KAPLAMA.indexOf(yuzeyKaplama) === -1) {
    return { gecerli: false, hata_kodu: "GECERSIZ_KAPLAMA", hata: "Geçersiz yüzey kaplama seçimi." };
  }

  const bakirOz = tamSayiAralikDogrula(pcb.bakir_oz, 1, 2);
  if (bakirOz === null || GUVENLIK_SABITLERI.IZINLI_BAKIR_OZ.indexOf(bakirOz) === -1) {
    return { gecerli: false, hata_kodu: "GECERSIZ_BAKIR", hata: "Bakır kalınlığı 1 oz veya 2 oz olmalıdır." };
  }

  if (typeof pcb.empedans_kontrolu !== "boolean") {
    return { gecerli: false, hata_kodu: "GECERSIZ_EMPEDANS", hata: "Empedans kontrolü evet/hayır olmalıdır." };
  }

  const dizgiIsteniyor = dizgiAktif && pcb.dizgi_isteniyor === true;
  const notMetni = pcb.not === undefined || pcb.not === null ? "" : duzMetinDogrula(pcb.not, 0, 1000);
  if (notMetni === null) {
    return { gecerli: false, hata_kodu: "GECERSIZ_NOT", hata: "Not alanı en fazla 1000 karakter olabilir." };
  }

  // Müşteri alanları
  const adSoyad = duzMetinDogrula(musteri.ad_soyad, 2, 100);
  if (!adSoyad) {
    return { gecerli: false, hata_kodu: "GECERSIZ_AD", hata: "Ad soyad 2 ile 100 karakter arasında olmalıdır." };
  }

  const epostaHam = duzMetinDogrula(musteri.eposta, 5, 160);
  if (!epostaHam || !GUVENLIK_SABITLERI.EPOSTA_DESEN.test(epostaHam)) {
    return { gecerli: false, hata_kodu: "GECERSIZ_EPOSTA", hata: "Geçerli bir e-posta adresi giriniz." };
  }
  const eposta = epostaHam.toLowerCase();

  const telefon = duzMetinDogrula(musteri.telefon, 7, 25);
  if (!telefon || !GUVENLIK_SABITLERI.TELEFON_DESEN.test(telefon)) {
    return { gecerli: false, hata_kodu: "GECERSIZ_TELEFON", hata: "Geçerli bir telefon numarası giriniz." };
  }

  const firma =
    musteri.firma === undefined || musteri.firma === null || musteri.firma === ""
      ? ""
      : duzMetinDogrula(musteri.firma, 0, 120);
  if (firma === null) {
    return { gecerli: false, hata_kodu: "GECERSIZ_FIRMA", hata: "Firma adı en fazla 120 karakter olabilir." };
  }

  const sehir = duzMetinDogrula(musteri.sehir, 2, 60);
  if (!sehir) {
    return { gecerli: false, hata_kodu: "GECERSIZ_SEHIR", hata: "Fatura / teslimat şehri giriniz." };
  }

  // Dosyalar (en fazla 3 dosya, dosya başına 25 MB, toplam 40 MB)
  const izinliDosyaAnahtarlari = Object.keys(dosyalar).filter(function (k) {
    return dosyalar[k] !== null && dosyalar[k] !== undefined;
  });
  if (izinliDosyaAnahtarlari.length > GUVENLIK_SABITLERI.MAKS_DOSYA_SAYISI) {
    return { gecerli: false, hata_kodu: "COK_FAZLA_DOSYA", hata: "İzin verilen maksimum dosya sayısı aşıldı." };
  }
  for (let i = 0; i < izinliDosyaAnahtarlari.length; i++) {
    const anahtar = izinliDosyaAnahtarlari[i];
    if (anahtar !== "gerber" && anahtar !== "bom" && anahtar !== "cpl") {
      return { gecerli: false, hata_kodu: "GECERSIZ_DOSYA_ROLU", hata: "Bilinmeyen dosya alanı gönderildi." };
    }
  }

  const dogrulanmisDosyalar = [];
  let toplamBayt = 0;

  const gerberKontrol = dosyaDogrula(dosyalar.gerber, "gerber", base64Cozucu);
  if (!gerberKontrol.gecerli) {
    return { gecerli: false, hata_kodu: "GECERSIZ_GERBER", hata: gerberKontrol.hata };
  }
  dogrulanmisDosyalar.push(gerberKontrol);
  toplamBayt += gerberKontrol.boyut;

  if (dizgiIsteniyor) {
    const bomKontrol = dosyaDogrula(dosyalar.bom, "bom", base64Cozucu);
    if (!bomKontrol.gecerli) {
      return { gecerli: false, hata_kodu: "GECERSIZ_BOM", hata: "Dizgi seçiliyse geçerli BOM dosyası gereklidir: " + bomKontrol.hata };
    }
    const cplKontrol = dosyaDogrula(dosyalar.cpl, "cpl", base64Cozucu);
    if (!cplKontrol.gecerli) {
      return { gecerli: false, hata_kodu: "GECERSIZ_CPL", hata: "Dizgi seçiliyse geçerli CPL dosyası gereklidir: " + cplKontrol.hata };
    }
    dogrulanmisDosyalar.push(bomKontrol, cplKontrol);
    toplamBayt += bomKontrol.boyut + cplKontrol.boyut;
  }

  if (toplamBayt > GUVENLIK_SABITLERI.MAKS_TOPLAM_BAYT) {
    return { gecerli: false, hata_kodu: "TOPLAM_BOYUT_ASIMI", hata: "Toplam dosya boyutu 40 MB sınırını aşıyor." };
  }

  return {
    gecerli: true,
    pcb: {
      katman: katman,
      adet: adet,
      en_mm: enMm,
      boy_mm: boyMm,
      kalinlik_mm: kalinlikMm,
      lehim_maskesi: lehimMaske,
      silk_rengi: silkRenk,
      yuzey_kaplama: yuzeyKaplama,
      bakir_oz: bakirOz,
      empedans_kontrolu: pcb.empedans_kontrolu,
      dizgi_isteniyor: dizgiIsteniyor,
      not: notMetni
    },
    musteri: {
      ad_soyad: adSoyad,
      eposta: eposta,
      telefon: telefon,
      firma: firma,
      sehir: sehir
    },
    dosyalar: dogrulanmisDosyalar
  };
}

/**
 * Cloudflare Turnstile token'ını sunucu tarafında doğrular.
 * Gizli anahtar yalnız Script Properties'ten (TURNSTILE_SECRET) okunur.
 */
function turnstileDogrula(token) {
  if (typeof token !== "string" || token.trim().length < 10 || token.length > 2048) {
    return { gecerli: false, hata: "İnsan doğrulaması (Turnstile) tamamlanmalıdır." };
  }

  const ozellikler = PropertiesService.getScriptProperties();
  const gizliAnahtar = ozellikler.getProperty("TURNSTILE_SECRET");
  if (!gizliAnahtar) {
    return { gecerli: false, hata: "Sunucu doğrulama yapılandırması tamamlanmamış." };
  }

  // Aynı Turnstile token'ının kısa pencerede tekrar kullanılmasını (replay) engelle
  const onbellek = CacheService.getScriptCache();
  const tokenAnahtari = "ts_used_" + sha256Hex(token).slice(0, 24);
  if (onbellek.get(tokenAnahtari)) {
    return { gecerli: false, hata: "Doğrulama kodu daha önce kullanıldı; lütfen sayfayı yenileyin." };
  }

  try {
    const yanit = UrlFetchApp.fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "post",
        contentType: "application/x-www-form-urlencoded",
        payload: {
          secret: gizliAnahtar,
          response: token.trim()
        },
        muteHttpExceptions: true
      }
    );

    if (yanit.getResponseCode() !== 200) {
      return { gecerli: false, hata: "İnsan doğrulama servisine erişilemedi." };
    }

    const sonuc = JSON.parse(yanit.getContentText());
    if (!sonuc || sonuc.success !== true) {
      return { gecerli: false, hata: "İnsan doğrulaması başarısız. Lütfen tekrar deneyin." };
    }

    // İsteğe bağlı alan adı (hostname) doğrulaması
    const izinliAlan = ozellikler.getProperty("IZINLI_ALAN_ADI");
    if (izinliAlan && sonuc.hostname && sonuc.hostname.toLowerCase() !== izinliAlan.toLowerCase()) {
      return { gecerli: false, hata: "Doğrulama alan adı uyuşmuyor." };
    }

    // Başarılı token'ı 5 dakika boyunca tekrar kullanıma kapat
    onbellek.put(tokenAnahtari, "1", 300);
    return { gecerli: true };
  } catch (e) {
    return { gecerli: false, hata: "İnsan doğrulama sırasında geçici bir hata oluştu." };
  }
}

/**
 * CacheService tabanlı hız sınırı kontrolü (Apps Script IP sağlamadığı için e-posta ve genel sayaç).
 * LockService altında çağrıldığında atomiktir.
 */
function hizSiniriKontrolEt(onbellek, anahtar, maksIstek, pencereSaniye) {
  const mevcutStr = onbellek.get(anahtar);
  const mevcut = mevcutStr ? parseInt(mevcutStr, 10) : 0;
  if (Number.isFinite(mevcut) && mevcut >= maksIstek) {
    return { izinli: false, kalan: 0 };
  }
  onbellek.put(anahtar, String(mevcut + 1), pencereSaniye);
  return { izinli: true, kalan: maksIstek - (mevcut + 1) };
}

/**
 * Sipariş takip sorgusunda kaba kuvvet kilidi (5 başarısız deneme -> 15 dk kilit).
 */
function takipKilitliMi(onbellek, siparisNo) {
  const kilitAnahtari = "tk_lock_" + sha256Hex(siparisNo).slice(0, 20);
  return onbellek.get(kilitAnahtari) === "1";
}

function takipHatasiKaydet(onbellek, siparisNo) {
  const hash = sha256Hex(siparisNo).slice(0, 20);
  const sayacAnahtari = "tk_err_" + hash;
  const kilitAnahtari = "tk_lock_" + hash;
  const mevcut = parseInt(onbellek.get(sayacAnahtari) || "0", 10) + 1;
  if (mevcut >= GUVENLIK_SABITLERI.TAKIP_MAKS_HATA) {
    onbellek.put(kilitAnahtari, "1", GUVENLIK_SABITLERI.TAKIP_KILIT_SANIYE);
    onbellek.remove(sayacAnahtari);
    return { kilitlendi: true, deneme: mevcut };
  }
  onbellek.put(sayacAnahtari, String(mevcut), GUVENLIK_SABITLERI.TAKIP_KILIT_SANIYE);
  return { kilitlendi: false, deneme: mevcut };
}

function takipHatasiniTemizle(onbellek, siparisNo) {
  const hash = sha256Hex(siparisNo).slice(0, 20);
  onbellek.remove("tk_err_" + hash);
  onbellek.remove("tk_lock_" + hash);
}

// Node.js birim testleri için güvenli dışa aktarım (Apps Script'te module tanımlı değildir)
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    GUVENLIK_SABITLERI,
    sabitZamanliEsitMi,
    htmlKacisla,
    tabloHucreGuvenli,
    epostaKonuTemizle,
    guvenliDuzNesneMi,
    musteriDosyaAdiTemizle,
    uzantiCikar,
    sihirliBaytDogrula,
    dosyaDogrula,
    tamSayiAralikDogrula,
    ondalikAralikDogrula,
    duzMetinDogrula,
    siparisYukunuDogrula,
    hizSiniriKontrolEt,
    takipKilitliMi,
    takipHatasiKaydet,
    takipHatasiniTemizle
  };
}
