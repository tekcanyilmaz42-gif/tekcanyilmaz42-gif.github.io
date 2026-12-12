/**
 * Kapra Robotics — PCB Sipariş ve Sipariş Takip İstemci Betiği
 *
 * Güvenlik ilkeleri:
 * 1. Bu dosyada HİÇBİR gizli anahtar bulunmaz. Yalnız herkese açık Turnstile site key
 *    ve Apps Script Web App dağıtım URL'si yer alır.
 * 2. Kullanıcıdan veya sunucudan gelen hiçbir metin innerHTML ile yazılmaz; yalnız textContent kullanılır.
 * 3. İstemci fiyat hesabı ve dosya kontrolleri yalnız kullanıcı deneyimi içindir;
 *    kesin fiyat ve tüm güvenlik kontrolleri sunucuda (Apps Script) yeniden yapılır.
 */
(() => {
  "use strict";

  // =========================================================================
  // YAYIN YAPILANDIRMASI (KURULUM.md Adım 4 ve 5'teki değerlerle güncelleyin)
  // =========================================================================
  const YAPILANDIRMA = Object.freeze({
    // "OTOMATIK" -> anlık tahmin + kesin sunucu hesabı | "TEKLIF" -> manuel teklif
    FIYAT_MODU: "OTOMATIK",
    // "VAR" -> BOM + CPL dizgi desteği açık | "YOK" -> yalnız çıplak PCB
    DIZGI_MODU: "VAR",
    // Google Apps Script Web App URL'si (herkese açık dağıtım ucu)
    WEB_APP_URL: "https://script.google.com/macros/s/AKfycbxrxsmplrBxuVs_lg8wvdcUpbFzg6pS-ti6Z0sQSZsvs5_ihRMl33KBQ7NB8bqeo_Ke6Q/exec",
    // Cloudflare Turnstile Site Key (herkese açık site anahtarı)
    TURNSTILE_SITE_KEY: "0x4AAAAAAGsh9pdGEEK5Mkh8",
    MAKS_DOSYA_BAYT: 25 * 1024 * 1024,
    MAKS_TOPLAM_BAYT: 40 * 1024 * 1024,
    VARLIK_SURUMU: "v5"
  });

  // Ön yüz tahmin tablosu (Fiyat.gs ile uyumlu; kesin hesap daima sunucuda yapılır)
  const TAHMIN_TABLO = Object.freeze({
    KATMAN_KURULUM: { 1: 420, 2: 550, 4: 1450, 6: 2950 },
    KATMAN_CM2: { 1: 0.42, 2: 0.58, 4: 1.25, 6: 2.15 },
    KAPLAMA: { "HASL": 1.0, "Kursunsuz HASL": 1.06, "ENIG": 1.24 },
    BAKIR: { 1: 1.0, 2: 1.28 },
    KALINLIK_EK: { 0.6: 180, 0.8: 120, 1.0: 0, 1.2: 0, 1.6: 0, 2.0: 160 },
    MASKE_EK: { Yesil: 0, Siyah: 90, Mavi: 90, Kirmizi: 90, Beyaz: 110, Sari: 110, "Mat Siyah": 150 },
    EMPEDANS_EK: 650,
    DIZGI_KURULUM: 1200,
    DIZGI_ADET: 45
  });

  const DURUM_ADIMLARI = [
    "Alındı",
    "İnceleniyor",
    "Teklif Gönderildi",
    "Onaylandı",
    "Üretimde",
    "Kalite Kontrol",
    "Kargoda",
    "Tamamlandı"
  ];

  let turnstileWidgetId = null;
  let aktifTurnstileToken = "";

  // -------------------------------------------------------------------------
  // Tema Yönetimi (index.html ile ortak localStorage anahtarı: kapra-apple-theme)
  // -------------------------------------------------------------------------
  function temaBaslat() {
    const toggle = document.getElementById("themeToggle");
    const toggleText = document.getElementById("themeToggleText");
    const logolar = document.querySelectorAll(".theme-logo");

    function uygula(tema) {
      const koyuMu = tema === "dark";
      document.documentElement.setAttribute("data-theme", tema);
      localStorage.setItem("kapra-apple-theme", tema);
      if (toggleText) {
        toggleText.textContent = koyuMu ? "Açık" : "Koyu";
      }
      logolar.forEach((img) => {
        img.src =
          (koyuMu ? "assets/brand/kapra_logo_light.png" : "assets/brand/kapra_logo_dark.png") +
          "?v=" +
          YAPILANDIRMA.VARLIK_SURUMU;
      });
    }

    const kayitli = localStorage.getItem("kapra-apple-theme") || "light";
    uygula(kayitli);

    if (toggle) {
      toggle.addEventListener("click", () => {
        const simdiki = document.documentElement.getAttribute("data-theme") || "light";
        uygula(simdiki === "dark" ? "light" : "dark");
      });
    }
  }

  // -------------------------------------------------------------------------
  // Cloudflare Turnstile Başlatma (harici script hazır olunca açıkça render eder)
  // -------------------------------------------------------------------------
  function turnstileBaslat() {
    const kapsayici = document.getElementById("turnstileContainer");
    if (!kapsayici) return;

    const tema = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

    function renderEt() {
      if (!window.turnstile || typeof window.turnstile.render !== "function") {
        return false;
      }
      if (turnstileWidgetId !== null) return true;
      turnstileWidgetId = window.turnstile.render(kapsayici, {
        sitekey: YAPILANDIRMA.TURNSTILE_SITE_KEY,
        theme: tema,
        language: "tr",
        callback: (token) => {
          aktifTurnstileToken = token || "";
        },
        "expired-callback": () => {
          aktifTurnstileToken = "";
        },
        "error-callback": () => {
          aktifTurnstileToken = "";
        }
      });
      return true;
    }

    if (!renderEt()) {
      let deneme = 0;
      const zamanlayici = setInterval(() => {
        deneme++;
        if (renderEt() || deneme > 40) {
          clearInterval(zamanlayici);
        }
      }, 250);
    }
  }

  function turnstileSifirla() {
    aktifTurnstileToken = "";
    if (window.turnstile && turnstileWidgetId !== null) {
      try {
        window.turnstile.reset(turnstileWidgetId);
      } catch (_) {
        // Sıfırlama hatası yok sayılır
      }
    }
  }

  // -------------------------------------------------------------------------
  // Yardımcı İşlevler (dosya okuma, sihirli bayt ön kontrolü, güvenli POST)
  // -------------------------------------------------------------------------
  function baytBicimle(bayt) {
    if (bayt < 1024) return bayt + " B";
    if (bayt < 1024 * 1024) return (bayt / 1024).toFixed(1) + " KB";
    return (bayt / (1024 * 1024)).toFixed(2) + " MB";
  }

  function uzantiAl(ad) {
    const temiz = String(ad || "").replace(/\.+$/, "");
    const idx = temiz.lastIndexOf(".");
    return idx > 0 ? temiz.slice(idx).toLowerCase() : "";
  }

  async function dosyaOnKontrol(dosya, izinliUzantilar) {
    if (!dosya) return { gecerli: false, hata: "Dosya seçilmedi." };
    const uzanti = uzantiAl(dosya.name);
    if (!izinliUzantilar.includes(uzanti)) {
      return {
        gecerli: false,
        hata: "İzin verilen uzantılar: " + izinliUzantilar.join(", ")
      };
    }
    if (dosya.size <= 0) {
      return { gecerli: false, hata: "Seçilen dosya boş." };
    }
    if (dosya.size > YAPILANDIRMA.MAKS_DOSYA_BAYT) {
      return { gecerli: false, hata: "Dosya boyutu 25 MB sınırını aşıyor." };
    }

    // İlk 8 baytı okuyarak temel imza ön kontrolü (kesin kontrol sunucuda)
    const baslikBuf = await dosya.slice(0, 8).arrayBuffer();
    const u8 = new Uint8Array(baslikBuf);
    if (uzanti === ".zip" || uzanti === ".xlsx") {
      if (!(u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 0x03 && u8[3] === 0x04)) {
        return { gecerli: false, hata: "Dosya geçerli bir ZIP/XLSX imzası taşımıyor." };
      }
    } else if (uzanti === ".rar") {
      if (!(u8[0] === 0x52 && u8[1] === 0x61 && u8[2] === 0x72 && u8[3] === 0x21)) {
        return { gecerli: false, hata: "Dosya geçerli bir RAR imzası taşımıyor." };
      }
    } else if (uzanti === ".7z") {
      if (
        !(
          u8[0] === 0x37 &&
          u8[1] === 0x7a &&
          u8[2] === 0xbc &&
          u8[3] === 0xaf &&
          u8[4] === 0x27 &&
          u8[5] === 0x1c
        )
      ) {
        return { gecerli: false, hata: "Dosya geçerli bir 7z imzası taşımıyor." };
      }
    }

    return { gecerli: true, uzanti };
  }

  function dosyayiBase64eCevir(dosya) {
    return new Promise((resolve, reject) => {
      const okuyucu = new FileReader();
      okuyucu.onload = () => {
        const sonuc = String(okuyucu.result || "");
        const virgul = sonuc.indexOf(",");
        if (virgul === -1) {
          reject(new Error("Dosya kodlanamadı."));
          return;
        }
        resolve(sonuc.slice(virgul + 1));
      };
      okuyucu.onerror = () => reject(new Error("Dosya okunamadı."));
      okuyucu.readAsDataURL(dosya);
    });
  }

  async function apiPostGonder(govdeNesnesi) {
    if (!YAPILANDIRMA.WEB_APP_URL) {
      throw new Error(
        "Arka uç Web App bağlantısı henüz tanımlanmadı. KURULUM.md Adım 4 sonrasında assets/siparis.js içindeki WEB_APP_URL alanını doldurun."
      );
    }
    if (!YAPILANDIRMA.WEB_APP_URL.startsWith("https://script.google.com/macros/s/")) {
      throw new Error("Arka uç URL'si yalnız güvenli Google Apps Script HTTPS adresi olabilir.");
    }

    // CORS ön kontrolünden kaçınmak için text/plain;charset=utf-8 başlığıyla JSON gövde
    const yanit = await fetch(YAPILANDIRMA.WEB_APP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(govdeNesnesi),
      redirect: "follow"
    });

    const hamMetin = await yanit.text();
    let veri;
    try {
      veri = JSON.parse(hamMetin);
    } catch (_) {
      throw new Error("Sunucudan beklenmeyen yanıt alındı.");
    }
    return veri;
  }

  function durumMesajiGoster(eleman, mesaj, hataMi) {
    if (!eleman) return;
    eleman.hidden = false;
    eleman.textContent = mesaj;
    eleman.classList.toggle("is-error", Boolean(hataMi));
    eleman.classList.toggle("is-info", !hataMi);
  }

  function durumMesajiGizle(eleman) {
    if (!eleman) return;
    eleman.hidden = true;
    eleman.textContent = "";
  }

  // -------------------------------------------------------------------------
  // SİPARİŞ SAYFASI (siparis.html)
  // -------------------------------------------------------------------------
  function siparisSayfasiBaslat() {
    const form = document.getElementById("pcbSiparisForm");
    if (!form) return;

    const dizgiAlani = document.getElementById("dizgiSecimGrubu");
    const dizgiDosyalari = document.getElementById("dizgiDosyaKutusu");
    const bomInput = document.getElementById("bomDosya");
    const cplInput = document.getElementById("cplDosya");
    const gerberInput = document.getElementById("gerberDosya");

    // DIZGI_MODU=YOK ise dizgi seçimi gizlenir
    if (YAPILANDIRMA.DIZGI_MODU !== "VAR" && dizgiAlani) {
      dizgiAlani.hidden = true;
    }

    // KVKK Penceresi (erişilebilir yerel <dialog>)
    const kvkkDialog = document.getElementById("kvkkDialog");
    const kvkkAcBtn = document.getElementById("kvkkAcBtn");
    const kvkkKapatBtn = document.getElementById("kvkkKapatBtn");
    if (kvkkAcBtn && kvkkDialog) {
      kvkkAcBtn.addEventListener("click", () => kvkkDialog.showModal());
    }
    if (kvkkKapatBtn && kvkkDialog) {
      kvkkKapatBtn.addEventListener("click", () => kvkkDialog.close());
    }

    function radyoDegeri(ad) {
      const secili = form.querySelector('input[name="' + ad + '"]:checked');
      return secili ? secili.value : "";
    }

    function anlikTahminHesapla(pcb) {
      if (YAPILANDIRMA.FIYAT_MODU !== "OTOMATIK") return null;
      const kurulum = TAHMIN_TABLO.KATMAN_KURULUM[pcb.katman];
      const cm2 = TAHMIN_TABLO.KATMAN_CM2[pcb.katman];
      const kaplama = TAHMIN_TABLO.KAPLAMA[pcb.yuzey_kaplama];
      const bakir = TAHMIN_TABLO.BAKIR[pcb.bakir_oz];
      if (!kurulum || !cm2 || !kaplama || !bakir) return null;

      let indirim = 1.0;
      if (pcb.adet >= 500) indirim = 0.72;
      else if (pcb.adet >= 200) indirim = 0.78;
      else if (pcb.adet >= 100) indirim = 0.84;
      else if (pcb.adet >= 50) indirim = 0.90;
      else if (pcb.adet >= 20) indirim = 0.95;

      const alan = ((pcb.en_mm * pcb.boy_mm) / 100) * pcb.adet;
      const kalinlikEk = TAHMIN_TABLO.KALINLIK_EK[pcb.kalinlik_mm] || 0;
      const maskeEk = TAHMIN_TABLO.MASKE_EK[pcb.lehim_maskesi] || 0;
      const empedansEk = pcb.empedans_kontrolu ? TAHMIN_TABLO.EMPEDANS_EK : 0;
      const dizgiEk = pcb.dizgi_isteniyor
        ? TAHMIN_TABLO.DIZGI_KURULUM + pcb.adet * TAHMIN_TABLO.DIZGI_ADET
        : 0;

      return Math.round((kurulum + alan * cm2 * kaplama * bakir * indirim + kalinlikEk + maskeEk + empedansEk + dizgiEk) * 100) / 100;
    }

    function ozetiGuncelle() {
      const katman = Number(radyoDegeri("katman"));
      const adet = Number(document.getElementById("pcbAdet").value) || 0;
      const enMm = Number(document.getElementById("pcbEn").value) || 0;
      const boyMm = Number(document.getElementById("pcbBoy").value) || 0;
      const kalinlikMm = Number(radyoDegeri("kalinlik"));
      const maske = radyoDegeri("lehim_maskesi");
      const silk = radyoDegeri("silk_rengi");
      const kaplama = radyoDegeri("yuzey_kaplama");
      const bakirOz = Number(radyoDegeri("bakir_oz"));
      const empedans = radyoDegeri("empedans") === "evet";
      const dizgi = YAPILANDIRMA.DIZGI_MODU === "VAR" && radyoDegeri("dizgi") === "var";

      if (dizgiDosyalari) {
        dizgiDosyalari.hidden = !dizgi;
      }

      // Özet alanlarını yalnız textContent ile güncelle
      document.getElementById("ozetKatman").textContent = katman + " Katman";
      document.getElementById("ozetBoyut").textContent = enMm + " × " + boyMm + " mm";
      document.getElementById("ozetAdet").textContent = adet + " adet";
      document.getElementById("ozetKalinlik").textContent = kalinlikMm + " mm · " + bakirOz + " oz";
      document.getElementById("ozetRenk").textContent = maske + " / " + silk;
      document.getElementById("ozetKaplama").textContent = kaplama;
      document.getElementById("ozetEmpedans").textContent = empedans ? "Evet" : "Hayır";
      document.getElementById("ozetDizgi").textContent = dizgi ? "Var (BOM + CPL)" : "Yok (Çıplak PCB)";

      // Toplam dosya boyutu sayacı
      let toplamBayt = 0;
      if (gerberInput && gerberInput.files[0]) toplamBayt += gerberInput.files[0].size;
      if (dizgi && bomInput && bomInput.files[0]) toplamBayt += bomInput.files[0].size;
      if (dizgi && cplInput && cplInput.files[0]) toplamBayt += cplInput.files[0].size;
      const boyutEl = document.getElementById("toplamBoyutBilgi");
      if (boyutEl) {
        boyutEl.textContent = "Toplam dosya boyutu: " + baytBicimle(toplamBayt) + " / 40 MB";
      }

      const fiyatDegerEl = document.getElementById("tahminiFiyatDeger");
      const fiyatNotEl = document.getElementById("tahminiFiyatNot");
      if (YAPILANDIRMA.FIYAT_MODU === "TEKLIF") {
        fiyatDegerEl.textContent = "Teklif Usulü";
        fiyatNotEl.textContent = "Dosyalarınız incelendikten sonra kesin fiyat e-posta ile gönderilir.";
        return;
      }

      const gecerliSayi =
        Number.isInteger(adet) &&
        adet >= 1 &&
        adet <= 1000 &&
        enMm >= 5 &&
        enMm <= 500 &&
        boyMm >= 5 &&
        boyMm <= 500;

      if (!gecerliSayi) {
        fiyatDegerEl.textContent = "—";
        fiyatNotEl.textContent = "Tahmin için geçerli adet (1–1000) ve boyut (5–500 mm) girin.";
        return;
      }

      const tahmin = anlikTahminHesapla({
        katman,
        adet,
        en_mm: enMm,
        boy_mm: boyMm,
        kalinlik_mm: kalinlikMm,
        lehim_maskesi: maske,
        yuzey_kaplama: kaplama,
        bakir_oz: bakirOz,
        empedans_kontrolu: empedans,
        dizgi_isteniyor: dizgi
      });
      fiyatDegerEl.textContent = tahmin !== null ? tahmin.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " TL" : "—";
      fiyatNotEl.textContent = "KDV hariç tahmini tutardır. Kesin fiyat sunucuda yeniden hesaplanır.";
    }

    async function dosyaDegisimiIsle(inputEl, metaEl, izinliUzantilar) {
      const dosya = inputEl.files && inputEl.files[0];
      const kutu = inputEl.closest(".dropzone");
      if (!dosya) {
        metaEl.textContent = "Dosya seçilmedi (en fazla 25 MB).";
        metaEl.classList.remove("is-error");
        if (kutu) kutu.classList.remove("has-file");
        ozetiGuncelle();
        return;
      }
      const kontrol = await dosyaOnKontrol(dosya, izinliUzantilar);
      if (!kontrol.gecerli) {
        metaEl.textContent = kontrol.hata;
        metaEl.classList.add("is-error");
        if (kutu) kutu.classList.remove("has-file");
      } else {
        metaEl.textContent = dosya.name + " (" + baytBicimle(dosya.size) + ")";
        metaEl.classList.remove("is-error");
        if (kutu) kutu.classList.add("has-file");
      }
      ozetiGuncelle();
    }

    gerberInput.addEventListener("change", () =>
      dosyaDegisimiIsle(gerberInput, document.getElementById("gerberMeta"), [".zip", ".rar", ".7z"])
    );
    if (bomInput) {
      bomInput.addEventListener("change", () =>
        dosyaDegisimiIsle(bomInput, document.getElementById("bomMeta"), [".csv", ".xlsx"])
      );
    }
    if (cplInput) {
      cplInput.addEventListener("change", () =>
        dosyaDegisimiIsle(cplInput, document.getElementById("cplMeta"), [".csv"])
      );
    }

    form.addEventListener("input", ozetiGuncelle);
    form.addEventListener("change", ozetiGuncelle);
    ozetiGuncelle();

    // Form Gönderimi
    const gonderBtn = document.getElementById("siparisGonderBtn");
    const hataKutusu = document.getElementById("siparisDurumMesaj");
    const formAlani = document.getElementById("siparisFormAlani");
    const sonucKarti = document.getElementById("siparisSonucKarti");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      durumMesajiGizle(hataKutusu);

      if (!aktifTurnstileToken) {
        durumMesajiGoster(hataKutusu, "Lütfen gönderimden önce insan doğrulamasını (Turnstile) tamamlayın.", true);
        return;
      }

      const dizgi = YAPILANDIRMA.DIZGI_MODU === "VAR" && radyoDegeri("dizgi") === "var";
      const gerberDosya = gerberInput.files && gerberInput.files[0];
      const gerberKontrol = await dosyaOnKontrol(gerberDosya, [".zip", ".rar", ".7z"]);
      if (!gerberKontrol.gecerli) {
        durumMesajiGoster(hataKutusu, "Gerber dosyası geçersiz: " + gerberKontrol.hata, true);
        return;
      }

      let bomDosya = null;
      let cplDosya = null;
      let toplamBayt = gerberDosya.size;

      if (dizgi) {
        bomDosya = bomInput.files && bomInput.files[0];
        cplDosya = cplInput.files && cplInput.files[0];
        const bomK = await dosyaOnKontrol(bomDosya, [".csv", ".xlsx"]);
        if (!bomK.gecerli) {
          durumMesajiGoster(hataKutusu, "BOM dosyası geçersiz: " + bomK.hata, true);
          return;
        }
        const cplK = await dosyaOnKontrol(cplDosya, [".csv"]);
        if (!cplK.gecerli) {
          durumMesajiGoster(hataKutusu, "CPL dosyası geçersiz: " + cplK.hata, true);
          return;
        }
        toplamBayt += bomDosya.size + cplDosya.size;
      }

      if (toplamBayt > YAPILANDIRMA.MAKS_TOPLAM_BAYT) {
        durumMesajiGoster(hataKutusu, "Toplam dosya boyutu 40 MB sınırını aşıyor.", true);
        return;
      }

      gonderBtn.disabled = true;
      gonderBtn.textContent = "Dosyalar hazırlanıyor ve gönderiliyor...";

      try {
        const dosyalarYuk = {
          gerber: {
            ad: gerberDosya.name,
            icerik_b64: await dosyayiBase64eCevir(gerberDosya)
          }
        };
        if (dizgi && bomDosya && cplDosya) {
          dosyalarYuk.bom = {
            ad: bomDosya.name,
            icerik_b64: await dosyayiBase64eCevir(bomDosya)
          };
          dosyalarYuk.cpl = {
            ad: cplDosya.name,
            icerik_b64: await dosyayiBase64eCevir(cplDosya)
          };
        }

        // Dikkat: İstemciden fiyat alanı GÖNDERİLMEZ; fiyat sunucuda hesaplanır.
        const istekGovdesi = {
          islem: "siparis_olustur",
          turnstile_token: aktifTurnstileToken,
          pcb: {
            katman: Number(radyoDegeri("katman")),
            adet: Number(document.getElementById("pcbAdet").value),
            en_mm: Number(document.getElementById("pcbEn").value),
            boy_mm: Number(document.getElementById("pcbBoy").value),
            kalinlik_mm: Number(radyoDegeri("kalinlik")),
            lehim_maskesi: radyoDegeri("lehim_maskesi"),
            silk_rengi: radyoDegeri("silk_rengi"),
            yuzey_kaplama: radyoDegeri("yuzey_kaplama"),
            bakir_oz: Number(radyoDegeri("bakir_oz")),
            empedans_kontrolu: radyoDegeri("empedans") === "evet",
            dizgi_isteniyor: dizgi,
            not: document.getElementById("pcbNot").value
          },
          musteri: {
            ad_soyad: document.getElementById("musteriAd").value,
            eposta: document.getElementById("musteriEposta").value,
            telefon: document.getElementById("musteriTelefon").value,
            firma: document.getElementById("musteriFirma").value,
            sehir: document.getElementById("musteriSehir").value
          },
          onaylar: {
            kvkk_okundu: document.getElementById("onayKvkk").checked,
            dosya_isleme_izni: document.getElementById("onayDosya").checked
          },
          dosyalar: dosyalarYuk
        };

        const sonuc = await apiPostGonder(istekGovdesi);
        if (!sonuc || sonuc.ok !== true || !sonuc.veri) {
          throw new Error((sonuc && sonuc.mesaj) || "Sipariş oluşturulamadı.");
        }

        // Başarı ekranını yalnız textContent ile doldur (XSS'e karşı tam koruma)
        document.getElementById("sonucSiparisNo").textContent = sonuc.veri.siparis_no || "";
        document.getElementById("sonucTakipAnahtari").textContent = sonuc.veri.takip_anahtari || "";
        document.getElementById("sonucFiyat").textContent = sonuc.veri.sunucu_fiyati || "";
        document.getElementById("sonucDurum").textContent = sonuc.veri.durum || "Alındı";

        formAlani.hidden = true;
        sonucKarti.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        durumMesajiGoster(hataKutusu, err.message || "Gönderim sırasında bir hata oluştu.", true);
        turnstileSifirla();
      } finally {
        gonderBtn.disabled = false;
        gonderBtn.textContent = "Siparişi Gönder";
      }
    });

    const kopyalaBtn = document.getElementById("bilgiKopyalaBtn");
    if (kopyalaBtn) {
      kopyalaBtn.addEventListener("click", async () => {
        const no = document.getElementById("sonucSiparisNo").textContent;
        const anahtar = document.getElementById("sonucTakipAnahtari").textContent;
        try {
          await navigator.clipboard.writeText("Sipariş No: " + no + "\nTakip Anahtarı: " + anahtar);
          kopyalaBtn.textContent = "Kopyalandı";
          setTimeout(() => {
            kopyalaBtn.textContent = "Bilgileri Kopyala";
          }, 2200);
        } catch (_) {
          kopyalaBtn.textContent = "Elle Kopyalayın";
        }
      });
    }
  }

  // -------------------------------------------------------------------------
  // SİPARİŞ TAKİP SAYFASI (takip.html)
  // -------------------------------------------------------------------------
  function takipSayfasiBaslat() {
    const form = document.getElementById("siparisTakipForm");
    if (!form) return;

    const anahtarInput = document.getElementById("takipAnahtari");
    const gosterBtn = document.getElementById("anahtarGosterBtn");
    if (gosterBtn && anahtarInput) {
      gosterBtn.addEventListener("click", () => {
        const gizliMi = anahtarInput.type === "password";
        anahtarInput.type = gizliMi ? "text" : "password";
        gosterBtn.textContent = gizliMi ? "Gizle" : "Göster";
      });
    }

    const sorgulaBtn = document.getElementById("takipSorgulaBtn");
    const durumMesaj = document.getElementById("takipDurumMesaj");
    const sonucKarti = document.getElementById("takipSonucKarti");
    const zamanCizelgesi = document.getElementById("takipZamanCizelgesi");

    function zamanCizelgesiniCiz(aktifDurum) {
      while (zamanCizelgesi.firstChild) {
        zamanCizelgesi.removeChild(zamanCizelgesi.firstChild);
      }
      const aktifIndeks = DURUM_ADIMLARI.indexOf(aktifDurum);
      DURUM_ADIMLARI.forEach((adim, idx) => {
        const div = document.createElement("div");
        div.className = "timeline-step";
        if (aktifIndeks >= 0 && idx < aktifIndeks) div.classList.add("is-done");
        if (idx === aktifIndeks) div.classList.add("is-current");
        div.textContent = adim;
        zamanCizelgesi.appendChild(div);
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      durumMesajiGizle(durumMesaj);
      sonucKarti.hidden = true;

      if (!aktifTurnstileToken) {
        durumMesajiGoster(durumMesaj, "Lütfen önce insan doğrulamasını (Turnstile) tamamlayın.", true);
        return;
      }

      const siparisNo = document.getElementById("takipSiparisNo").value.trim().toUpperCase();
      const eposta = document.getElementById("takipEposta").value.trim().toLowerCase();
      const takipAnahtari = anahtarInput.value.trim().toUpperCase();

      sorgulaBtn.disabled = true;
      sorgulaBtn.textContent = "Sorgulanıyor...";

      try {
        const sonuc = await apiPostGonder({
          islem: "siparis_sorgula",
          turnstile_token: aktifTurnstileToken,
          siparis_no: siparisNo,
          eposta: eposta,
          takip_anahtari: takipAnahtari
        });

        if (!sonuc || sonuc.ok !== true || !sonuc.veri) {
          throw new Error((sonuc && sonuc.mesaj) || "Sipariş bilgileri doğrulanamadı.");
        }

        const v = sonuc.veri;
        document.getElementById("tsSiparisNo").textContent = v.siparis_no || "";
        document.getElementById("tsDurum").textContent = v.durum || "";
        document.getElementById("tsTarih").textContent = v.tarih || "";
        document.getElementById("tsAd").textContent = v.ad_soyad || "";
        document.getElementById("tsFiyat").textContent = v.sunucu_fiyati || "";

        const pcbOzet = v.pcb
          ? v.pcb.katman +
            " katman · " +
            v.pcb.adet +
            " adet · " +
            v.pcb.en_mm +
            "×" +
            v.pcb.boy_mm +
            " mm · " +
            v.pcb.kalinlik_mm +
            " mm · " +
            v.pcb.yuzey_kaplama +
            " · " +
            v.pcb.bakir_oz +
            " oz" +
            (v.pcb.dizgi_isteniyor ? " · Dizgi Var" : "")
          : "Kayıtlı";
        document.getElementById("tsPcbOzet").textContent = pcbOzet;

        zamanCizelgesiniCiz(v.durum || "Alındı");
        sonucKarti.hidden = false;
      } catch (err) {
        durumMesajiGoster(durumMesaj, err.message || "Sorgulama başarısız.", true);
      } finally {
        sorgulaBtn.disabled = false;
        sorgulaBtn.textContent = "Durumu Sorgula";
        turnstileSifirla();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Hafif GSAP Giriş Animasyonu (varsa)
  // -------------------------------------------------------------------------
  function animasyonBaslat() {
    if (!window.gsap) return;
    window.gsap.fromTo(
      ".order-hero, .form-card, .summary-card",
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: "power2.out" }
    );
  }

  temaBaslat();
  turnstileBaslat();
  siparisSayfasiBaslat();
  takipSayfasiBaslat();
  animasyonBaslat();
})();
