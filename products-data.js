window.KAPRA_ASSET_VER = "v6";

window.KAPRA_PRODUCTS = {
  global_v1: {
    id: "global_v1",
    name: "Global V1",
    category: "Asansör Kontrol Sistemi",
    heroHeadline: "Kompakt pano alanı.\nDev güvenlik.",
    heroLead: "Avrupa ve Türkiye standartlarına tam uyumlu yeni nesil asansör ana kontrol ünitesi. Karmaşık kablolamayı sadeleştirir, 7/24 kesintisiz çalışır.",
    heroImg: "assets/renders/hero_studio.png",
    framesBase: "assets/frames",
    highlights: [
      {
        lead: "EN 81-20 ve EN 81-50 uyumu.",
        body: "Kaçak ve hava mesafeleri kartın fiziğine işlenmiştir. Kablosuz RF modülü olmadığı için ek RED testi gerektirmez.",
        stat: "EN 81-50",
        statSub: "Tam standart uyumu",
        img: "assets/renders/hero_studio.png"
      },
      {
        lead: "5 kVrms galvanik izolasyon.",
        body: "Yüksek gerilim emniyet zinciri, 24 V saha girişleri ve haberleşme hatları 9 fiziksel izolasyon yarığıyla tamamen ayrılır.",
        stat: "5 kVrms",
        statSub: "9 adet izolasyon yarığı",
        img: "assets/renders/hero_exploded.png"
      },
      {
        lead: "Zorlamalı kontaklı emniyet röleleri.",
        body: "Çift Finder 50.12 Tip B emniyet rölesi, kontak kaynak yapması durumunda mekanik geri besleme ile arızayı anında yakalar.",
        stat: "EN 61810-3",
        statSub: "Çift zorlamalı röle",
        img: "assets/renders/view_top.png"
      },
      {
        lead: "Serin, kararlı ve doğrulamalı.",
        body: "Otomatik 3B termal analizde 100 üzerinden 100 skor ve 48,5 °C maksimum bileşen sıcaklığı ile zorlu makine dairelerine hazır.",
        stat: "100 / 100",
        statSub: "Termal doğrulama skoru",
        img: "assets/renders/Global_v1_iso.png"
      }
    ],
    designTitle: "Pano içinde yer açan\nsade yerleşim.",
    designLead: "220 × 160 mm boyutundaki endüstriyel form faktörü,",
    designBody: "250 V AC yüksek gerilim çıkışlarını, 16 adet izole 24 V saha girişini ve CAN FD / RS-485 hatlarını birbirinden net bölgelere ayırarak montaj hatasını en aza indirir.",
    views: [
      { label: "Stüdyo", src: "assets/renders/hero_studio.png", cap: "Global V1 — 2 oz bakır, kurşunsuz ENIG kaplama ve UL 94 V-0 gövde." },
      { label: "Üstten", src: "assets/renders/view_top.png", cap: "220 × 160 mm üst yüzey — Yüksek gerilim, lojik ve saha bölgeleri net ayrılmış." },
      { label: "Patlayan Görünüm", src: "assets/renders/hero_exploded.png", cap: "Tüm röleler, klemensler, optokuplörler ve 168 MHz kontrol çekirdeği." },
      { label: "İzometrik", src: "assets/renders/Global_v1_iso.png", cap: "7,50 mm aralıklı yüksek gerilim klemensleri ve 9 freze izolasyon yarığı." }
    ],
    explodedTitle: "İç mimarisine\nyakından bakın.",
    explodedSub: "Her bileşen, emniyet ve uzun ömür için yerli yerinde.",
    callouts: [
      { step: "01", title: "Endüstriyel gövde.", text: "220 × 160 mm UL 94 V-0 laminat, 2 oz bakır ve altın (ENIG) yüzey kaplaması." },
      { step: "02", title: "Zorlamalı emniyet röleleri.", text: "2× Finder 50.12 Tip B ve 4× 16 A Schrack rölesi ile 250 V AC güvenli anahtarlama." },
      { step: "03", title: "168 MHz akıllı çekirdek.", text: "STM32F407 işlemci, bağımsız donanımsal Watchdog, olay kayıt EEPROM'u ve pil destekli RTC." },
      { step: "04", title: "16 izole saha girişi.", text: "Yangın (EN 81-73), itfaiyeci (81-72), alarm (81-28), revizyon ve CAN FD / RS-485 tek kartta." }
    ],
    archEyebrow: "Mimari",
    archTitle: "Tek kartta tam pano kontrolü.",
    archZones: [
      {
        tab: "Emniyet & Röleler",
        title: "250 V AC emniyet zinciri ve zorlamalı kontak izleme.",
        desc: "110–140 emniyet zincirini 4 ayrı noktadan 5 kVrms optokuplörlerle izler. 9 fiziksel freze yarığı ve ≥4,5 mm kaçak mesafesi IEC 60664-1 Kirlilik Derecesi 3 şartlarını doğrudan karşılar.",
        stats: [
          { val: "≥ 4,5 mm", lbl: "HV ↔ SELV kaçak mesafesi" },
          { val: "9 adet", lbl: "Freze izolasyon yarığı" },
          { val: "2× Tip B", lbl: "Finder 50.12 zorlamalı röle" },
          { val: "4× 16 A", lbl: "TE Schrack güç rölesi" }
        ]
      },
      {
        tab: "Akıllı Çekirdek",
        title: "168 MHz işlem gücü, donanımsal gözetim.",
        desc: "STM32F407VGT6 çekirdeği, bağımsız TPS3823 Watchdog devresi ve 64-Kbit olay kayıt EEPROM'u ile tüm trafik ve hata geçmişini kesintisiz kaydeder.",
        stats: [
          { val: "168 MHz", lbl: "ARM Cortex-M4 çekirdek" },
          { val: "48,5 °C", lbl: "Maks. jonksiyon sıcaklığı" },
          { val: "64-Kbit", lbl: "Olay kayıt EEPROM + RTC" },
          { val: "0 Hata", lbl: "KiCad 10 ERC ve DRC" }
        ]
      },
      {
        tab: "Saha & Sürücü",
        title: "Evrensel VVVF sürücü ve bina entegrasyonu.",
        desc: "16 adet galvanik izole 24 V saha girişi, EN 81-70 gong ve EN 81-28 alarm çıkışları ile izole CAN FD ve RS-485 hatları sayesinde tüm modern sürücülere doğrudan bağlanır.",
        stats: [
          { val: "16 Kanal", lbl: "İzole 24 V DC saha girişi" },
          { val: "5 kVrms", lbl: "İzole CAN FD hattı" },
          { val: "2,5 kVrms", lbl: "İzole RS-485 VVVF hattı" },
          { val: "600 W", lbl: "TVS + PTC + CMC EMC ön katı" }
        ]
      }
    ],
    bento: [
      { stat: "198 / 198", label: "Bağlı ağ", lead: "Sıfır açık bağlantı.", text: "2.079 saf 45° bakır segment ve 3 ayrı toprak düzlemiyle eksiksiz yönlendirme." },
      { stat: "100 / 100", label: "Termal skor", lead: "7/24 serin çalışma.", text: "25 °C ortamda yalnızca 0,39 W kayıp ve 48,5 °C maksimum bileşen sıcaklığı." },
      { stat: "EN 81-20", label: "Standart", lead: "Belgelendirmeye hazır.", text: "2014/33/AB Asansör Yönetmeliği ve ISO 8100-1/2:2026 ilkeleriyle tasarlandı." },
      { stat: "2 oz Cu", label: "Bakır kalınlığı", lead: "Endüstriyel dayanım.", text: "70 µm kalın bakır ve kurşunsuz ENIG altın kaplama ile yüksek akım güvenliği." }
    ],
    specs: [
      { cat: "Boyut ve Yapı", rows: ["220,0 × 160,0 mm · 2 Katman FR-4 UL 94 V-0", "2 oz (70 µm) bakır kalınlığı · Kurşunsuz ENIG (RoHS)", "184 footprint (147 SMD, 33 THT) · 2.079 saf 45° bakır iz"] },
      { cat: "İşlemci ve Güvenilirlik", rows: ["STM32F407VGT6 (ARM Cortex-M4, 168 MHz, LQFP-100)", "Bağımsız donanımsal Watchdog (TPS3823-33DBVR)", "64-Kbit I2C olay kayıt EEPROM (24LC64) + CR2032 RTC"] },
      { cat: "İzolasyon ve Emniyet", rows: ["2× Finder 50.12 EN 61810-3 Tip B zorlamalı kontaklı emniyet rölesi", "4× TE Schrack RT314024 16 A / 250 V AC güç rölesi", "4 kanal 110–230 V emniyet zinciri (LTV-814, 5 kVrms, seri 2× 22 kΩ 1W)", "9 adet Edge.Cuts freze izolasyon yarığı · HV↔SELV ≥ 4,5 mm"] },
      { cat: "Saha ve Haberleşme", rows: ["16× galvanik izole 24 V DC saha girişi (4× LTV-847)", "EN 81-73 yangın, EN 81-72 itfaiyeci, EN 81-28 alarm ve EN 81-70 gong", "İzole CAN FD (ISO1042DWVR, 5 kVrms) + İzole RS-485 (ADM2483BRWZ, 2,5 kVrms)"] },
      { cat: "Doğrulama", rows: ["KiCad 10 ERC: 0 Hata / 0 Uyarı · DRC: 0 İhlal / 0 Açık Ağ", "kicad-happy Termal Analiz: 100 / 100 skor (en sıcak parça U11: 48,5 °C)"] }
    ]
  },

  kortogu_ukb: {
    id: "kortogu_ukb",
    name: "Kortogu UKB",
    category: "Roket Uçuş Bilgisayarı",
    heroHeadline: "Avuç içi boyut.\n480 MHz güç.",
    heroLead: "Yüksek irtifa roketleri ve otonom hava araçları için 39 × 43 mm alanda 480 MHz işlemci, çift barometre, 2 W LoRa telemetri, 9 servo kanalı ve çift piro ateşleme.",
    heroImg: "assets/products/kortogu_ukb/renders/hero_studio.png",
    framesBase: "assets/products/kortogu_ukb/frames",
    highlights: [
      {
        lead: "480 MHz STM32H743 çekirdek.",
        body: "Gerçek zamanlı uçuş kontrolü, sensör füzyonu ve 128-Mbit QSPI kara kutu kaydını tek bir 4 katmanlı kartta birleştirir.",
        stat: "480 MHz",
        statSub: "ARM Cortex-M7",
        img: "assets/products/kortogu_ukb/renders/hero_studio.png"
      },
      {
        lead: "Çift yedekli barometre ve 9-DOF IMU.",
        body: "BMP280 ve BMP388 basınç sensörleri ile BNO055 9-eksen yönelim sensörü, apogee tespitinde tek-hata riskini ortadan kaldırır.",
        stat: "2× Baro",
        statSub: "BMP280 + BMP388 + BNO055",
        img: "assets/products/kortogu_ukb/renders/view_top.png"
      },
      {
        lead: "Alt yüzde gömülü 2 W LoRa telemetri.",
        body: "E22-400M33S (433 MHz, 2 W) modülü kartın alt yüzüne entegre edilerek gövde içi hacimden tasarruf sağlar.",
        stat: "2 Watt",
        statSub: "433 MHz SX1268 LoRa",
        img: "assets/products/kortogu_ukb/renders/hero_exploded.png"
      },
      {
        lead: "9 servo kanalı ve izole 5 A BEC.",
        body: "Crowbar TVS korumalı 5 V / 5 A BEC, servo akım darbelerini uçuş işlemcisinden ve telemetriden tamamen yalıtır.",
        stat: "5 A BEC",
        statSub: "9× Servo + SBUS + Çift Piro",
        img: "assets/products/kortogu_ukb/renders/kicad_iso.png"
      }
    ],
    designTitle: "39 × 43 mm alanda\n4 katmanlı yoğunluk.",
    designLead: "Mat siyah 4 katmanlı aviyonik gövde,",
    designBody: "üst yüzde STM32H743, sensörler, 9 servo çıkışı ve piro katını; alt yüzde ise 2 W LoRa telemetri modülünü kesintisiz toprak kalkanıyla ayırır.",
    views: [
      { label: "Stüdyo", src: "assets/products/kortogu_ukb/renders/hero_studio.png", cap: "Kortogu UKB v1.2 Rev D — 39 × 43 mm ultra-kompakt 4 katmanlı aviyonik." },
      { label: "Üstten", src: "assets/products/kortogu_ukb/renders/view_top.png", cap: "STM32H743, BNO055, çift barometre, 5 A BEC ve 10× 3-pin servo/SBUS sırası." },
      { label: "Patlayan Görünüm", src: "assets/products/kortogu_ukb/renders/hero_exploded.png", cap: "Üst sensör/MCU katmanı yukarı, alt yüzdeki 2 W LoRa modülü aşağı ayrılır." },
      { label: "İzometrik", src: "assets/products/kortogu_ukb/renders/kicad_iso.png", cap: "JST-SH/GH kompakt GNSS, SİT/SUT, USB-CDC ve piro bağlantıları." }
    ],
    explodedTitle: "Çift yüzlü aviyonik.\nTek parça denge.",
    explodedSub: "Üstte yüksek hızlı işlemci ve sensörler, altta 2 W telemetri modülü.",
    callouts: [
      { step: "01", title: "39 × 43 mm 4 katman.", text: "Kesintisiz In1 GND düzlemi, 3.577 iz segmenti ve 575 via ile 0 DRC hatası." },
      { step: "02", title: "Çift barometre ve IMU.", text: "BMP280 + BMP388 basınç sensörleri, BNO055 9-DOF IMU ve 128-Mbit QSPI flash." },
      { step: "03", title: "Alt yüzde 2 W LoRa.", text: "E22-400M33S (SX1268) modülü ve 50 Ω empedans uyumlu π-ağı + U.FL anten çıkışı." },
      { step: "04", title: "9 servo ve çift piro.", text: "5 V / 5 A korumalı BEC, donanımsal SBUS ve süreklilik izlemeli drogue/ana piro." }
    ],
    archEyebrow: "Mimari",
    archTitle: "Her görev katmanı bağımsız korunur.",
    archZones: [
      {
        tab: "Uçuş & Sensörler",
        title: "480 MHz STM32H743 ve yedekli sensör füzyonu.",
        desc: "İki farklı aileden basınç sensörü (BMP280 + BMP388) ve BNO055 9-DOF IMU verileri 128-Mbit W25Q128 QSPI belleğine yüksek hızda kaydedilir.",
        stats: [
          { val: "480 MHz", lbl: "STM32H743VIT6 MCU" },
          { val: "BMP280+388", lbl: "Çift yedekli barometre" },
          { val: "9-DOF", lbl: "BNO055 akıllı IMU" },
          { val: "128-Mbit", lbl: "QSPI kara kutu belleği" }
        ]
      },
      {
        tab: "Telemetri & GNSS",
        title: "2 W 433 MHz LoRa ve harici TBS M10Q GNSS.",
        desc: "Alt yüzdeki E22-400M33S modülü 50 Ω RF hattıyla uzun menzilli telemetri sağlarken, JST-SH/GH portları GNSS, SİT/SUT ve Dronecode USB-CDC bağlantısını sunar.",
        stats: [
          { val: "2 Watt", lbl: "E22-400M33S (433 MHz)" },
          { val: "50 Ω", lbl: "Empedans kontrollü RF" },
          { val: "M10Q", lbl: "Harici GNSS + Pusula" },
          { val: "USB-CDC", lbl: "Dronecode JST-GH 4P" }
        ]
      },
      {
        tab: "Servo & Piro",
        title: "5 A korumalı servo BEC ve çift kurtarma kanalı.",
        desc: "TPS56528 5 A BEC ve crowbar TVS, servo darbelerini lojik hattan ayırır. Batarya 6,4 V altına indiğinde BEC kapanarak uçuş bilgisayarını açık tutar.",
        stats: [
          { val: "9× PWM", lbl: "Servo + 1× SBUS girişi" },
          { val: "5 V / 5 A", lbl: "Ayrık servo BEC + 4 A sigorta" },
          { val: "2 Kanal", lbl: "Süreklilik izlemeli piro" },
          { val: "100 / 100", lbl: "Doğrulanmış termal skor" }
        ]
      }
    ],
    bento: [
      { stat: "39×43 mm", label: "Kompakt boyut", lead: "Dar roket gövdelerine uyar.", text: "Kızaklı U-kanal raylara oturan ve 2× M2 montaj delikli ultra-kompakt mekanik." },
      { stat: "146 / 146", label: "Bağlı ağ", lead: "0 DRC hatası.", text: "Özgün yönlendiriciyle 3.577 iz ve 575 via; sıfır bağlanmamış ped." },
      { stat: "100 / 100", label: "Termal skor", lead: "9 termal via ile soğutma.", text: "5 A BEC termal pedi doğrudan iç GND düzlemine bağlıdır." },
      { stat: "6,4 V", label: "Öncelik koruması", lead: "Önce uçuş bilgisayarı.", text: "Düşük pilde BEC otomatik kesilir; UKB ve telemetri görevine devam eder." }
    ],
    specs: [
      { cat: "Boyut ve Katman", rows: ["39,0 × 43,0 mm · 4 Katman (F.Cu / In1 GND / In2 3V3 / B.Cu)", "151 footprint (108 üst, 43 alt) · 3.577 iz · 575 via"] },
      { cat: "İşlemci ve Sensörler", rows: ["STM32H743VIT6 (ARM Cortex-M7, 480 MHz, LQFP-100)", "BNO055 9-DOF IMU (I2C1) + BMP280 & BMP388 Çift Barometre (SPI1)", "W25Q128JV 128-Mbit QSPI Flash kara kutu"] },
      { cat: "Telemetri ve Arayüz", rows: ["E22-400M33S (SX1268, 2 W, 433 MHz, alt yüz, 50 Ω RF + U.FL)", "TBS M10Q GNSS (JST-SH 6P), SİT/SUT (JST-SH 5P), USB-CDC (JST-GH 4P)", "Sol alt köşede 5-pin SWD test pedleri + USB-DFU programlama"] },
      { cat: "Güç, Servo ve Piro", rows: ["3S Li-Po giriş · P-FET ters polarite + SMF15CA TVS", "Lojik: TPS62933 (5 V / 3 A) + TLV75733 (3,3 V)", "Servo BEC: TPS56528DDA (5 V / 5 A), 4 A sigorta + SMF5.0A crowbar TVS", "9× Servo PWM + Donanımsal SBUS + ARM/Drogue/Ana çift piro (JST-GH 4P)"] },
      { cat: "Doğrulama", rows: ["KiCad 10 DRC: 0 Hata / 0 Açık Ağ · 146/146 ağ bağlı", "kicad-happy Termal: 100 / 100 · EMC Ön Kontrol: 61,0 / 100"] }
    ]
  },

  nara_hd: {
    id: "nara_hd",
    name: "Nara HD",
    category: "5,8 GHz Dijital Video Hava Birimi",
    heroHeadline: "10 km menzil.\nYalnızca 38 gram.",
    heroLead: "İnsansız hava araçları için 5,8 GHz 720p30 H.265 dijital video hava birimi. 29 dBm 2T2R RF gücü, 94/100 EMC başarısı ve OpenIPC / wfb-ng uyumu.",
    heroImg: "assets/products/nara_hd/renders/hero_studio.png",
    framesBase: "assets/products/nara_hd/frames",
    highlights: [
      {
        lead: "10 km görüş hattı menzili.",
        body: "29 dBm 2T2R çıkış gücü ve wfb-ng STBC+LDPC hata düzeltme ile analog gürültü olmadan net 720p30 H.265 aktarım.",
        stat: "10 km",
        statSub: "5,8 GHz · ≤29 dBm 2T2R",
        img: "assets/products/nara_hd/renders/hero_studio.png"
      },
      {
        lead: "94/100 doğrulanmış EMC skoru.",
        body: "ngspice simülasyonlu sönümlü LC giriş filtresi ve 394 GND dikiş viasıyla uçuş elektroniğini etkilemeden çalışır.",
        stat: "94 / 100",
        statSub: "EMC ön denetim skoru",
        img: "assets/products/nara_hd/renders/view_top.png"
      },
      {
        lead: "Tek yüz dizgi, ≈38 gram hafiflik.",
        body: "136 komponentin tamamı üst yüzde yer alır; tek reflow ile temiz seri üretim ve düşük uçuş ağırlığı sunar.",
        stat: "≈ 38 g",
        statSub: "88 × 50 mm · 4 katman",
        img: "assets/products/nara_hd/renders/hero_exploded.png"
      },
      {
        lead: "OpenIPC, MAVLink ve Ethernet hazır.",
        body: "4-şerit MIPI CSI (IMX415/335) kamera girişi, ESD korumalı MAVLink OSD ve hızlı yazılım yükleme için 10/100 Ethernet.",
        stat: "H.265",
        statSub: "SigmaStar SSC338Q SoC",
        img: "assets/products/nara_hd/renders/kicad_iso.png"
      }
    ],
    designTitle: "Yüksek frekans için\nmilimetrik hassasiyet.",
    designLead: "4 katmanlı tek-yüz Rev C yerleşimi,",
    designBody: "0,09 mm çift-içi eşleşmeli 4-şerit MIPI hatları, 550 GND geçiş deliği ve her portta ESD korumasıyla laboratuvar düzeyinde sinyal bütünlüğü sunar.",
    views: [
      { label: "Stüdyo", src: "assets/products/nara_hd/renders/hero_studio.png", cap: "Nara HD Rev C — 88 × 50 mm, 4 katmanlı 5,8 GHz dijital video hava birimi." },
      { label: "Üstten", src: "assets/products/nara_hd/renders/view_top.png", cap: "136 komponentin tamamı üst yüzde; 394 RF dikiş viasıyla yüksek ekranlama." },
      { label: "Patlayan Görünüm", src: "assets/products/nara_hd/renders/hero_exploded.png", cap: "SSC338Q H.265 SoC, BL-M8812EU2 2T2R RF modülü, 24-pin MIPI FPC ve ESD portları." },
      { label: "İzometrik", src: "assets/products/nara_hd/renders/kicad_iso.png", cap: "Çift modül üstü IPEX anten çıkışı — harici RF iz kaybı olmadan doğrudan iletim." }
    ],
    explodedTitle: "Sinyal bütünlüğü\nher katmanda.",
    explodedSub: "Tek yüz dizgi, düşük gürültülü 6 güç rayı ve 29 dBm 2T2R RF.",
    callouts: [
      { step: "01", title: "≈38 g tek-yüz 4 katman.", text: "88 × 50 mm, 1,0 mm ince profil, 721 via ve 394 RF dikiş deliği." },
      { step: "02", title: "SigmaStar SSC338Q SoC.", text: "Gömülü 2 Gbit DDR3 bellek ve 0,09 mm eşleşmeli 4-şerit MIPI CSI kamera girişi." },
      { step: "03", title: "29 dBm 2T2R RF birimi.", text: "BL-M8812EU2 (RTL8812EU) üzerinde 2× IPEX anten çıkışı ve wfb-ng FEC." },
      { step: "04", title: "2S–6S sönümlü güç & ESD.", text: "19 dB harmonik bastıran giriş filtresi, 6 sensör LDO'su ve ESD korumalı MAVLink/ETH." }
    ],
    archEyebrow: "Mimari",
    archTitle: "Kameradan 10 km öteye dijital netlik.",
    archZones: [
      {
        tab: "Kamera & SoC",
        title: "SigmaStar SSC338Q H.265 ve 4-şerit MIPI CSI.",
        desc: "IMX415 / IMX335 sensörlerinden 24-pin 0,5 mm FPC ile aldığı görüntüyü gömülü 2 Gbit DDR3 ve OpenIPC yazılımıyla düşük gecikmeli H.265 akışına dönüştürür.",
        stats: [
          { val: "SSC338Q", lbl: "QFN-128 · 2 Gbit DDR3" },
          { val: "0,09 mm", lbl: "MIPI çift-içi eşleşme" },
          { val: "720p30", lbl: "Düşük gecikmeli H.265" },
          { val: "OpenIPC", lbl: "Açık kaynak yazılım" }
        ]
      },
      {
        tab: "5,8 GHz RF",
        title: "BL-M8812EU2 ile 29 dBm 2T2R MIMO iletim.",
        desc: "RTL8812EU tabanlı RF modülü üzerindeki 2 adet IPEX çıkışı sayesinde PCB üzerinde RF kaybı oluşmadan wfb-ng STBC+LDPC yayını yapılır.",
        stats: [
          { val: "≤ 29 dBm", lbl: "Yüksek RF çıkış gücü" },
          { val: "2T2R", lbl: "Çift IPEX MIMO anten" },
          { val: "5825 MHz", lbl: "20 MHz · MCS0/1 FEC" },
          { val: "10 km", lbl: "Görüş hattı menzil hedefi" }
        ]
      },
      {
        tab: "Güç & Portlar",
        title: "2S–6S sönümlü filtre, 94/100 EMC ve ESD koruması.",
        desc: "ngspice ile optimize edilmiş sönümlü giriş filtresi 800 kHz harmoniğini ~19 dB bastırır. UART0, MAVLink UART1 ve 10/100 Ethernet TPD4E05U06 ile korunur.",
        stats: [
          { val: "7–26 V", lbl: "2S–6S geniş giriş" },
          { val: "−19 dB", lbl: "ngspice harmonik bastırma" },
          { val: "94 / 100", lbl: "EMC analiz skoru" },
          { val: "100 / 100", lbl: "Termal analiz skoru" }
        ]
      }
    ],
    bento: [
      { stat: "94 / 100", label: "EMC skoru", lead: "Temiz RF ve güç katı.", text: "22 bağımsız ngspice simülasyonuyla doğrulanmış anti-rezonans ve dekuplaj halkası." },
      { stat: "100 / 100", label: "Termal skor", lead: "Verimli güç dönüşümü.", text: "TPS54302 + TLV62569 DC-DC kademeleri ve 4 ayrı düşük gürültülü sensör LDO'su." },
      { stat: "0 Hata", label: "KiCad DRC", lead: "140/140 ağ tam bağlı.", text: "Özel sinyal bütünlüğü (SI) DRC kurallarıyla 0 hata ve 0 açık ped." },
      { stat: "394", label: "Dikiş viası", lead: "Tam çevre ekranlama.", text: "Kenar boyunca 2 mm, iç ızgarada 2,5 mm aralıkla 550 GND geçiş deliği." }
    ],
    specs: [
      { cat: "Boyut ve Ağırlık", rows: ["88,0 × 50,0 mm · 4 Katman ≈ 1,0 mm · ≈ 38 g uçuş ağırlığı", "136 footprint — %100 üst yüz (tek reflow üretim)"] },
      { cat: "Video ve RF", rows: ["SigmaStar SSC338Q (QFN-128, gömülü 2 Gbit DDR3, H.265)", "LB-LINK BL-M8812EU2 (RTL8812EU, 2T2R, ≤ 29 dBm, 2× IPEX)", "24-pin 0,5 mm FPC, 4-şerit MIPI CSI (IMX415 / IMX335) · 0,09 mm eşleşme", "OpenIPC + wfb-ng (5825 MHz, 20 MHz, MCS0/1, STBC+LDPC)"] },
      { cat: "Güç ve Arayüz", rows: ["7–26 V (2S–6S) → R30/C63 sönümlü LC filtre → TPS54302 (5 V / 3 A)", "TLV62569 (3V3 / 1V5 / 0,85–1,0 V) + sensör LDO'ları (2V9, 2V8, 1V8, 1V1)", "UART0 (debug), UART1 (MAVLink), 10/100 Ethernet — tümünde TPD4E05U06 ESD"] },
      { cat: "Doğrulama", rows: ["KiCad 10 ERC: 0 Hata / 0 Uyarı · DRC (SI kurallı): 0 Hata / 0 Açık Ağ", "kicad-happy EMC: 94,0 / 100 · Termal: 100 / 100 · 22 ngspice analizi"] }
    ]
  },

  nara_loadcell: {
    id: "nara_loadcell",
    name: "Nara Loadcell",
    category: "İtki & Güç Test Sistemi",
    heroHeadline: "Her gramı,\nher watt'ı görün.",
    heroLead: "İHA motor ve pervane test standları için modüler ölçüm kartı. 24-bit HX711 yük hücresi, ACS758 yüksek akım Hall sensörü ve ESP32 kablosuz veri toplama tek kartta.",
    heroImg: "assets/products/nara_loadcell/renders/hero_studio.png",
    framesBase: "assets/products/nara_loadcell/frames",
    highlights: [
      {
        lead: "24-bit hassas itki ölçümü.",
        body: "4 telli loadcell klemensi doğrudan HX711 24-bit amplifikatöre bağlanır; motor itki eğrilerini gram hassasiyetinde kaydeder.",
        stat: "24-Bit",
        statSub: "HX711 yük hücresi ADC",
        img: "assets/products/nara_loadcell/renders/hero_studio.png"
      },
      {
        lead: "Yüksek akım ve gerilim birlikte.",
        body: "ACS758LCB Hall akım sensörü ve 0–25 V gerilim girişiyle anlık güç (W) ve motor-pervane verimliliği (g/W) tek seferde ölçülür.",
        stat: "g / W",
        statSub: "ACS758 + 0–25 V ölçüm",
        img: "assets/products/nara_loadcell/renders/hero_exploded.png"
      },
      {
        lead: "ESP32 ile kablosuz test kaydı.",
        body: "30-pin ESP32 DevKit V1 çekirdeği sayesinde pervane test standından güvenli mesafede Wi-Fi / BLE canlı veri takibi.",
        stat: "Wi-Fi + BLE",
        statSub: "ESP32 DevKit V1 çekirdek",
        img: "assets/products/nara_loadcell/renders/view_top.png"
      },
      {
        lead: "Sıfır breadboard, tak-çıkar modülerlik.",
        body: "Dişi soketli taşıyıcı kart ve 4× M3 montaj deliği ile titreşimli testlerde temas kaybı olmadan hızlı modül değişimi.",
        stat: "100%",
        statSub: "3B STEP & 0 açık ağ",
        img: "assets/products/nara_loadcell/renders/kicad_iso.png"
      }
    ],
    designTitle: "Laboratuvar için\ntemiz ve modüler.",
    designLead: "124 × 70 mm tek katmanlı taşıyıcı kart,",
    designBody: "ESP32, HX711 ve ACS758 modüllerini sağlam dişi soketlerle taşır; dağınık jumper kablolarını ortadan kaldırarak tekrarlanabilir test sonuçları verir.",
    views: [
      { label: "Stüdyo", src: "assets/products/nara_loadcell/renders/hero_studio.png", cap: "Nara Loadcell v1.2 — ESP32, HX711 ve ACS758 modülleri tek taşıyıcı kartta." },
      { label: "Üstten", src: "assets/products/nara_loadcell/renders/view_top.png", cap: "124 × 70 mm, 4× M3 köşe montaj delikli ve vidalı klemensli sade yerleşim." },
      { label: "Patlayan Görünüm", src: "assets/products/nara_loadcell/renders/hero_exploded.png", cap: "FreeCAD ile üretilmiş 3 özel çok-gövdeli STEP modülü tek parça halinde ayrılır." },
      { label: "İzometrik", src: "assets/products/nara_loadcell/renders/kicad_iso.png", cap: "KiCad 10 doğrulamalı 0 eksik 3B STEP model yerleşimi." }
    ],
    explodedTitle: "Tak-çıkar modüller.\nSıfır kablo karmaşası.",
    explodedSub: "Her modül kendi soketine oturur, saniyeler içinde yenilenir.",
    callouts: [
      { step: "01", title: "124 × 70 mm taşıyıcı kart.", text: "Tek katman, 0 via, geniş bakır yollar ve 4× M3 montaj deliği." },
      { step: "02", title: "HX711 24-bit itki ölçümü.", text: "4 telli vidalı klemens (E+/E-/A+/A-) ile hassas yük hücresi okuması." },
      { step: "03", title: "ACS758 yüksek akım sensörü.", text: "Hall-effect izolasyonlu akım ölçümü ve 0–25 V batarya gerilim girişi." },
      { step: "04", title: "ESP32 kablosuz veri toplama.", text: "Wi-Fi, Bluetooth ve USB seri çıkışıyla güvenli mesafeden canlı kayıt." }
    ],
    archEyebrow: "Mimari",
    archTitle: "İtki, akım ve gerilim aynı zaman ekseninde.",
    archZones: [
      {
        tab: "Yük Hücresi (HX711)",
        title: "24-bit çözünürlükle hassas itki eğrisi.",
        desc: "4 pinli vidalı loadcell klemensi doğrudan HX711 modülüne ulaşır; 100 nF dekuplaj kondansatörleriyle titreşimli motor testlerinde temiz sinyal sağlar.",
        stats: [
          { val: "24-Bit", lbl: "HX711 ADC çözünürlüğü" },
          { val: "4-Pin", lbl: "Vidalı loadcell klemensi" },
          { val: "Soketli", lbl: "1×4 + 1×6 tak-çıkar yapı" },
          { val: "0 Via", lbl: "Temiz tek katman hat" }
        ]
      },
      {
        tab: "Akım & Gerilim",
        title: "ACS758LCB Hall akım ve 0–25 V gerilim ölçümü.",
        desc: "Kalın bakır baralı ACS758LCB akım modülü ve 10 kΩ korumalı 0–25 V gerilim sensörü girişiyle anlık güç (W) ve verimlilik (g/W) doğrudan hesaplanır.",
        stats: [
          { val: "ACS758", lbl: "Hall-effect akım sensörü" },
          { val: "0–25 V", lbl: "Batarya gerilim girişi (J2)" },
          { val: "5 V IN", lbl: "Vidalı besleme klemensi" },
          { val: "74,5 / 100", lbl: "EMC analiz skoru" }
        ]
      },
      {
        tab: "ESP32 & 3B STEP",
        title: "Kablosuz ESP32 ve tam 3B mekanik uyumluluk.",
        desc: "ESP32 DevKit V1 kablosuz telemetri sunar. Proje için FreeCAD 1.1 ile üretilen 3 özel çok-gövdeli STEP modeli mekanik test standı montajına birebir hazırdır.",
        stats: [
          { val: "30-Pin", lbl: "ESP32 DevKit V1 soketi" },
          { val: "3 / 3", lbl: "Özel FreeCAD STEP modeli" },
          { val: "12 / 12", lbl: "Bağlı ağ (0 açık)" },
          { val: "4× M3", lbl: "Köşe montaj deliği" }
        ]
      }
    ],
    bento: [
      { stat: "124×70 mm", label: "Kart boyutu", lead: "Sağlam test standı uyumu.", text: "4 köşede M3 montaj deliği ve titreşime dayanıklı vidalı klemensler." },
      { stat: "3 / 3", label: "Yeni 3B STEP", lead: "Eksiksiz 3B kütüphane.", text: "ESP32 (11 gövde), HX711 (6 gövde) ve ACS758 (7 gövde) FreeCAD ile üretildi." },
      { stat: "74,5 / 100", label: "EMC skoru", lead: "Temiz ölçüm sinyalleri.", text: "kicad-happy EMC ön denetiminden 74,5/100 skor ve 12/12 tam bağlı ağ." },
      { stat: "1 Katman", label: "Kolay üretim", lead: "Hızlı prototipleme.", text: "43 geniş bakır iz ve 0 via ile CNC kazıma veya hızlı PCB üretimine hazır." }
    ],
    specs: [
      { cat: "Boyut ve Yapı", rows: ["124,0 × 70,0 mm · 1 Katman · 0 Via · 43 geniş bakır segment", "14 footprint · 12/12 ağ %100 bağlı · 4× M3 köşe montaj deliği"] },
      { cat: "Modüller ve Sensörler", rows: ["U1: ESP32 DevKit V1 30-Pin (Wi-Fi + BLE + USB seri)", "U2: HX711 24-Bit Loadcell Amplifikatör Modülü", "U3: ACS758LCB Hall-Effect Yüksek Akım Sensörü Modülü (CJMCU-758)"] },
      { cat: "Bağlantılar", rows: ["J1: 4-Pin 5,08 mm vidalı Loadcell klemensi", "J2: 0–25 V Gerilim Sensörü girişi + 2× 10 kΩ / 2× 100 nF filtre", "J4: 2-Pin 5,08 mm 5 V güç giriş klemensi"] },
      { cat: "3B STEP Modelleri (Yeni)", rows: ["ESP32_DevKitV1_30P.step · HX711_Module.step · ACS758_Module.step", "Nara_loadcell.3dshapes, .pretty ve .kicad_pcb içine %100 bağlı (0 eksik model)"] }
    ]
  },

  donence_stepper: {
    id: "donence_stepper",
    name: "Dönence-27",
    category: "Akıllı Step Motor Sürücü",
    heroHeadline: "50 × 50 mm gövde.\nSessiz kapalı çevrim.",
    heroLead: "NEMA motor arkasına doğrudan oturan akıllı kapalı çevrim step sürücü. TMC2209 sessiz sürüş, ESP32-S3 kablosuz kontrol, 12-bit manyetik enkoder ve 20 V USB-C PD tek kartta.",
    heroImg: "assets/products/donence_stepper/renders/hero_studio.png",
    framesBase: "assets/products/donence_stepper/frames",
    highlights: [
      {
        lead: "12-bit manyetik kapalı çevrim.",
        body: "Kartın alt yüzünde motor miline merkezlenmiş AS5600 manyetik açı sensörü ve 10 kΩ NTC sıcaklık sensörüyle gerçek zamanlı konum ve ısı koruması.",
        stat: "12-Bit",
        statSub: "AS5600 kapalı çevrim enkoder",
        img: "assets/products/donence_stepper/renders/hero_studio.png"
      },
      {
        lead: "98,5/100 EMC ve −%51 düşük döngü endüktansı.",
        body: "loopviz ile 7,39 nH'den 3,61 nH'ye indirilen TPS54202 sıcak döngüsü ve kicad-happy'de 98,5/100 EMC skoru ile olağanüstü temiz anahtarlama.",
        stat: "98,5 / 100",
        statSub: "EMC skoru · 3,61 nH sıcak döngü",
        img: "assets/products/donence_stepper/renders/hero_exploded.png"
      },
      {
        lead: "Tek kablodan 20 V USB-C PD güç.",
        body: "CH224K USB-C PD denetleyici (5–20 V), SMF24A TVS koruması ve TPS54202 2 A buck ile harici adaptör karmaşası olmadan doğrudan USB-C besleme.",
        stat: "5–20 V PD",
        statSub: "CH224K + SMF24A TVS",
        img: "assets/products/donence_stepper/renders/view_top.png"
      },
      {
        lead: "KiTherm sonlu eleman ısıl doğrulamalı.",
        body: "TMC2209 (2 A RMS, UART) ve 1 mm termal ped ile motor gövdesinde yalnızca 65,3 °C; kicad-happy termal skorunda 100/100.",
        stat: "65,3 °C",
        statSub: "KiTherm SPARTA · 100/100 termal",
        img: "assets/products/donence_stepper/renders/kicad_iso.png"
      }
    ],
    designTitle: "Motorun arkasına tam oturan\n50 × 50 mm mimari.",
    designLead: "2 katmanlı, 628 geçiş delikli ve 0 DRC hatalı kart,",
    designBody: "üst yüzde ESP32-S3, TMC2209, USB-C PD, Qwiic I2C ve 5 kontrol butonunu; alt yüzde ise motor miline hizalı AS5600 enkoderi ve NTC sıcaklık sensörünü bir araya getirir.",
    views: [
      { label: "Stüdyo", src: "assets/products/donence_stepper/renders/hero_studio.png", cap: "Dönence-27 v1.2 — 50 × 50 mm kapalı çevrim akıllı step sürücü." },
      { label: "Üstten", src: "assets/products/donence_stepper/renders/view_top.png", cap: "ESP32-S3-MINI-1, TMC2209, CH224K USB-C PD, Qwiic ve 5 kenar butonu." },
      { label: "Patlayan Görünüm", src: "assets/products/donence_stepper/renders/hero_exploded.png", cap: "Üst sürücü/MCU katı yukarı, alt yüzdeki AS5600 enkoder ve NTC sensörü aşağı ayrılır." },
      { label: "İzometrik", src: "assets/products/donence_stepper/renders/kicad_iso.png", cap: "KiCad 10 izometrik görünüm — 1.315 saf 45°/90° yol, 628 via, 0 hata." }
    ],
    explodedTitle: "Sürücü, enkoder ve Wi-Fi.\nTek bir karede.",
    explodedSub: "Üstte TMC2209 + ESP32-S3 + USB-C PD, altta mil merkezli AS5600 enkoder.",
    callouts: [
      { step: "01", title: "50 × 50 mm 2 katman.", text: "52/52 ağ tam bağlı, 628 via, 0 DRC hatası ve açık alt soğutma penceresi." },
      { step: "02", title: "TMC2209 sessiz sürüş.", text: "2 A RMS akım, UART yapılandırma, 6,25–6,37 nH optimize A/B köprü döngüleri." },
      { step: "03", title: "ESP32-S3 + USB-C PD.", text: "8 MB Flash Wi-Fi/BLE kontrolcü, CH224K 5–20 V PD girişi ve 3,61 nH TPS54202 buck." },
      { step: "04", title: "Alt yüzde AS5600 & NTC.", text: "Motor miline merkezli 12-bit manyetik açı ölçümü ve 10 kΩ motor sıcaklık izleme." }
    ],
    archEyebrow: "Mimari",
    archTitle: "loopviz, KiTherm ve SPICE ile doğrulanmış güç.",
    archZones: [
      {
        tab: "Sürücü & Enkoder",
        title: "TMC2209 2 A RMS sessiz sürüş ve AS5600 kapalı çevrim.",
        desc: "TMC2209-LA-T sürücü UART üzerinden dinamik akım kontrolü sunar. Alt yüzdeki AS5600-ASOM 12-bit manyetik enkoder ve 10 kΩ NTC sensörü adım kaçırma ve ısınmayı anlık izler.",
        stats: [
          { val: "TMC2209", lbl: "2 A RMS · StealthChop2 + UART" },
          { val: "12-Bit", lbl: "AS5600 manyetik açı sensörü" },
          { val: "65,3 °C", lbl: "Motor üstü KiTherm sıcaklığı" },
          { val: "10 kΩ NTC", lbl: "Alt yüz motor ısı sensörü" }
        ]
      },
      {
        tab: "USB-C PD & Buck",
        title: "CH224K 20 V PD girişi ve 3,61 nH ultra-düşük döngü.",
        desc: "Tek USB-C kablosundan 5–20 V güç çeker. VBUS hattı SMF24A TVS ve 50 V X7R kondansatörlerle korunur; TPS54202 buck sıcak döngüsü loopviz ile %51 küçültülmüştür.",
        stats: [
          { val: "5–20 V PD", lbl: "CH224K USB-C PD alıcı" },
          { val: "3,61 nH", lbl: "TPS54202 sıcak döngü (−%51)" },
          { val: "SMF24A", lbl: "VBUS TVS aşırı gerilim koruması" },
          { val: "< 10 mΩ", lbl: "1 MHz dekuplaj empedansı" }
        ]
      },
      {
        tab: "ESP32-S3 & Arayüz",
        title: "Kablosuz ESP32-S3 kontrol, Qwiic I2C ve 5 buton.",
        desc: "ESP32-S3-MINI-1-N8 (8 MB Flash) ile Wi-Fi/BLE üzerinden uzaktan konum kontrolü yapılır. Qwiic/STEMMA-QT I2C, AUX IO, 5 kenar butonu ve 3 durum LED'i hızlı devreye alma sağlar.",
        stats: [
          { val: "ESP32-S3", lbl: "Wi-Fi + BLE · 8 MB Flash" },
          { val: "Qwiic I2C", lbl: "JST-SH 4P + AUX 3P arayüz" },
          { val: "98,5 / 100", lbl: "kicad-happy EMC skoru" },
          { val: "9 / 9", lbl: "SPICE alt devre doğrulaması" }
        ]
      }
    ],
    bento: [
      { stat: "98,5 / 100", label: "EMC skoru", lead: "Olağanüstü temiz tasarım.", text: "kicad-happy EMC denetiminde 98,5/100 skor ve 1 MHz'de 10 mΩ altı dekuplaj." },
      { stat: "3,61 nH", label: "Sıcak döngü (−%51)", lead: "loopviz ile optimize edildi.", text: "TPS54202 sıcak döngüsü 7,39 nH'den 3,61 nH'ye ve tek üst katmana indirildi." },
      { stat: "65,3 °C", label: "KiTherm FEA", lead: "Sonlu eleman ısıl doğrulama.", text: "1 mm gap pad ile motor üstünde 1,26 A RMS yükte serin ve güvenli çalışma." },
      { stat: "0 Hata", label: "KiCad 10 DRC", lead: "Üretime hazır BOM + CPL.", text: "70 footprint, 52/52 bağlı ağ, LCSC BOM/CPL ve asimetrik fiducial işaretleri." }
    ],
    specs: [
      { cat: "Boyut ve Katman", rows: ["50,0 × 50,0 mm · 2 Katman · 1.315 iz (saf 45°/90°) · 628 via", "70 footprint (51 üst, 19 alt) · 52/52 ağ %100 bağlı · 0 DRC hatası"] },
      { cat: "Motor Sürücü ve Kapalı Çevrim", rows: ["TMC2209-LA-T (QFN-28, 2 A RMS, UART, StealthChop2)", "AS5600-ASOM 12-bit manyetik açı enkoderi (alt yüz, motor miline merkezli)", "10 kΩ B3950 NTC motor sıcaklık sensörü (alt yüz) + 2× 0,1 Ω 1206 şönt"] },
      { cat: "İşlemci, Güç ve Arayüzler", rows: ["ESP32-S3-MINI-1-N8 (Wi-Fi + BLE, 8 MB Flash)", "CH224K USB-C PD (5–20 V) + SMF24A TVS + 10 µF 50 V giriş kondansatörleri", "TPS54202DDCR (4,5–28 V → 3,3 V / 2 A senkron buck, 3,61 nH döngü)", "JST-XH 4P motor, Qwiic/STEMMA-QT I2C, AUX 3P, 5× B3U-1000P buton, 3× LED"] },
      { cat: "Doğrulama (loopviz + KiTherm + kicad-happy)", rows: ["loopviz: TPS54202 3,61 nH (−%51), TMC2209 A/B köprüleri 6,37 / 6,25 nH", "KiTherm (SPARTA FEA): motor üstünde 1 mm gap pad ile TMC 65,3 °C, ESP32 50 °C", "kicad-happy: Termal 100/100 · EMC 98,5/100 · SPICE 9/9 geçiş · LCSC BOM/CPL hazır"] }
    ]
  }
};
