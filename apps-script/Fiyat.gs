/**
 * Kapra Robotics — PCB Sipariş Sistemi: Sunucu Taraflı Yetkili Fiyat Motoru
 *
 * BAŞLANGIÇ AYARLARI (buradan değiştirilebilir):
 * - FIYAT_MODU: "OTOMATIK" (anlık tahmin + kesin sunucu hesabı) veya "TEKLIF" (manuel teklif)
 * - DIZGI_MODU: "VAR" (BOM + CPL yükleme destekli) veya "YOK" (yalnız çıplak PCB)
 * - ODEME_MODU: "YOK" (sitede ödeme alınmaz)
 *
 * İstemciden gelen hiçbir fiyat, indirim veya toplam değeri bu modüle girmez;
 * her zaman yalnız doğrulanmış PCB özelliklerinden sunucuda yeniden hesaplanır.
 */

const SISTEM_AYARLARI = Object.freeze({
  FIYAT_MODU: "OTOMATIK", // "OTOMATIK" | "TEKLIF"
  DIZGI_MODU: "VAR",      // "VAR" | "YOK"
  ODEME_MODU: "YOK",      // Bu sürümde ödeme alınmaz
  PARA_BIRIMI: "TRY"
});

// Sunucu tarafı baz fiyat tablosu (TL, KDV hariç)
const FIYAT_TABLOSU = Object.freeze({
  KATMAN_KURULUM: {
    1: 420,
    2: 550,
    4: 1450,
    6: 2950
  },
  KATMAN_CM2_BIRIM: {
    1: 0.42,
    2: 0.58,
    4: 1.25,
    6: 2.15
  },
  KAPLAMA_CARPAN: {
    "HASL": 1.0,
    "Kursunsuz HASL": 1.06,
    "ENIG": 1.24
  },
  BAKIR_CARPAN: {
    1: 1.0,
    2: 1.28
  },
  KALINLIK_EK: {
    0.6: 180,
    0.8: 120,
    1.0: 0,
    1.2: 0,
    1.6: 0,
    2.0: 160
  },
  MASKE_EK: {
    "Yesil": 0,
    "Siyah": 90,
    "Mavi": 90,
    "Kirmizi": 90,
    "Beyaz": 110,
    "Sari": 110,
    "Mat Siyah": 150
  },
  EMPEDANS_EK: 650,
  DIZGI_KURULUM_EK: 1200,
  DIZGI_ADET_BASI: 45
});

/**
 * Adet kademesine göre ölçek indirimi katsayısı döner (yalnız sunucu hesaplar).
 */
function adetIndirimKatsayisi(adet) {
  if (adet >= 500) return 0.72;
  if (adet >= 200) return 0.78;
  if (adet >= 100) return 0.84;
  if (adet >= 50) return 0.90;
  if (adet >= 20) return 0.95;
  return 1.0;
}

/**
 * Doğrulanmış PCB nesnesinden kesin sunucu fiyatını hesaplar.
 * FIYAT_MODU === "TEKLIF" ise tutar null döner ve manuel inceleme mesajı üretilir.
 */
function sunucuFiyatiHesapla(pcb, modGecersizKilma) {
  const mod = modGecersizKilma || SISTEM_AYARLARI.FIYAT_MODU;
  if (mod === "TEKLIF") {
    return {
      mod: "TEKLIF",
      para_birimi: SISTEM_AYARLARI.PARA_BIRIMI,
      tutar: null,
      etiket: "Teklif incelemesi sonrası e-posta ile bildirilecek"
    };
  }

  const ozellikVar = function (tablo, anahtar) {
    return Object.prototype.hasOwnProperty.call(tablo, anahtar);
  };

  if (
    !ozellikVar(FIYAT_TABLOSU.KATMAN_KURULUM, pcb.katman) ||
    !ozellikVar(FIYAT_TABLOSU.KATMAN_CM2_BIRIM, pcb.katman) ||
    !ozellikVar(FIYAT_TABLOSU.KAPLAMA_CARPAN, pcb.yuzey_kaplama) ||
    !ozellikVar(FIYAT_TABLOSU.BAKIR_CARPAN, pcb.bakir_oz) ||
    !ozellikVar(FIYAT_TABLOSU.KALINLIK_EK, pcb.kalinlik_mm) ||
    !ozellikVar(FIYAT_TABLOSU.MASKE_EK, pcb.lehim_maskesi)
  ) {
    throw new Error("Fiyat hesaplama parametreleri geçersiz.");
  }

  const kurulum = FIYAT_TABLOSU.KATMAN_KURULUM[pcb.katman];
  const cm2Birim = FIYAT_TABLOSU.KATMAN_CM2_BIRIM[pcb.katman];
  const kaplamaCarpan = FIYAT_TABLOSU.KAPLAMA_CARPAN[pcb.yuzey_kaplama];
  const bakirCarpan = FIYAT_TABLOSU.BAKIR_CARPAN[pcb.bakir_oz];
  const kalinlikEk = FIYAT_TABLOSU.KALINLIK_EK[pcb.kalinlik_mm];
  const maskeEk = FIYAT_TABLOSU.MASKE_EK[pcb.lehim_maskesi];

  const tekKartAlanCm2 = (pcb.en_mm * pcb.boy_mm) / 100.0;
  const toplamAlanCm2 = tekKartAlanCm2 * pcb.adet;
  const alanMaliyeti =
    toplamAlanCm2 * cm2Birim * kaplamaCarpan * bakirCarpan * adetIndirimKatsayisi(pcb.adet);

  const empedansEk = pcb.empedans_kontrolu ? FIYAT_TABLOSU.EMPEDANS_EK : 0;
  const dizgiEk = pcb.dizgi_isteniyor
    ? FIYAT_TABLOSU.DIZGI_KURULUM_EK + pcb.adet * FIYAT_TABLOSU.DIZGI_ADET_BASI
    : 0;

  const toplam = Math.round((kurulum + alanMaliyeti + kalinlikEk + maskeEk + empedansEk + dizgiEk) * 100) / 100;

  return {
    mod: "OTOMATIK",
    para_birimi: SISTEM_AYARLARI.PARA_BIRIMI,
    tutar: toplam,
    etiket: toplam.toFixed(2) + " TL (KDV hariç, sunucu hesabı)"
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    SISTEM_AYARLARI,
    FIYAT_TABLOSU,
    adetIndirimKatsayisi,
    sunucuFiyatiHesapla
  };
}
