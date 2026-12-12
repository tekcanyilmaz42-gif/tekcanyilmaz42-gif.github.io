(() => {
  gsap.registerPlugin(ScrollTrigger);
  const V = window.KAPRA_ASSET_VER || "v3";
  const withV = (url) => `${url}?v=${V}`;

  // 1. Theme Switcher (Default: Apple Light #FFFFFF; Toggle: Apple Pro Dark #000000)
  const themeToggle = document.getElementById("themeToggle");
  const themeToggleText = document.getElementById("themeToggleText");
  const themeLogos = document.querySelectorAll(".theme-logo");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("kapra-apple-theme", theme);
    themeToggleText.textContent = isDark ? "Açık" : "Koyu";
    themeLogos.forEach((img) => {
      img.src = withV(isDark ? "assets/brand/kapra_logo_light.png" : "assets/brand/kapra_logo_dark.png");
    });
  }

  const savedTheme = localStorage.getItem("kapra-apple-theme") || "light";
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  // 2. Cinema Exploded View State (48 Pure-Black Frames per Product)
  const TOTAL_FRAMES = 48;
  const canvas = document.getElementById("explodedCanvas");
  const ctx = canvas.getContext("2d");
  const scrubber = document.getElementById("frameScrubber");
  const framePercent = document.getElementById("framePercent");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playPauseIcon = document.getElementById("playPauseIcon");

  const frameCache = {};
  let activeProductId = "global_v1";
  let currentFrame = 0;
  let isPlaying = false;
  let playTimer = null;

  function getFramesFor(productId, framesBase) {
    if (frameCache[productId]) return frameCache[productId];
    const arr = new Array(TOTAL_FRAMES);
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = withV(`${framesBase}/frame_${String(i).padStart(3, "0")}.webp`);
      img.onload = () => {
        if (activeProductId === productId && i === currentFrame) {
          drawFrame(currentFrame);
        }
      };
      arr[i] = img;
    }
    frameCache[productId] = arr;
    return arr;
  }

  function updateCallout(idx) {
    const p = window.KAPRA_PRODUCTS[activeProductId];
    const u = idx / (TOTAL_FRAMES - 1);
    let stage = 0;
    if (u >= 0.78) stage = 3;
    else if (u >= 0.50) stage = 2;
    else if (u >= 0.22) stage = 1;
    const c = p.callouts[stage];
    document.getElementById("ccStep").textContent = c.step;
    document.getElementById("ccTitle").textContent = c.title;
    document.getElementById("ccText").textContent = c.text;
  }

  function drawFrame(idx) {
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(idx)));
    currentFrame = clamped;
    const p = window.KAPRA_PRODUCTS[activeProductId];
    const frames = getFramesFor(activeProductId, p.framesBase);
    const img = frames[clamped];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    scrubber.value = clamped;
    framePercent.textContent = `${Math.round((clamped / (TOTAL_FRAMES - 1)) * 100)}%`;
    updateCallout(clamped);
  }

  function stopAutoPlay() {
    isPlaying = false;
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    playPauseIcon.textContent = "▶";
  }

  ScrollTrigger.create({
    trigger: "#exploded-showcase",
    start: "top top",
    end: "bottom bottom",
    scrub: 0.35,
    onUpdate: (self) => {
      if (isPlaying) return;
      drawFrame(self.progress * (TOTAL_FRAMES - 1));
    }
  });

  scrubber.addEventListener("input", (e) => {
    stopAutoPlay();
    drawFrame(Number(e.target.value));
  });

  playPauseBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopAutoPlay();
      return;
    }
    isPlaying = true;
    playPauseIcon.textContent = "❚❚";
    let dir = currentFrame >= TOTAL_FRAMES - 1 ? -1 : 1;
    playTimer = setInterval(() => {
      let next = currentFrame + dir;
      if (next >= TOTAL_FRAMES - 1) {
        next = TOTAL_FRAMES - 1;
        dir = -1;
      } else if (next <= 0) {
        next = 0;
        dir = 1;
      }
      drawFrame(next);
    }, 62);
  });

  // 3. Highlights Carousel Controls
  const hlTrack = document.getElementById("highlightsTrack");
  const hlDots = document.getElementById("highlightsDots");

  function updateHighlightDots() {
    const cards = hlTrack.querySelectorAll(".hl-card");
    if (!cards.length) return;
    const center = hlTrack.scrollLeft + hlTrack.clientWidth / 2;
    let closest = 0;
    let minD = Infinity;
    cards.forEach((c, idx) => {
      const cCenter = c.offsetLeft + c.offsetWidth / 2;
      const d = Math.abs(center - cCenter);
      if (d < minD) {
        minD = d;
        closest = idx;
      }
    });
    hlDots.querySelectorAll(".c-dot").forEach((dot, i) => dot.classList.toggle("active", i === closest));
  }

  hlTrack.addEventListener("scroll", () => requestAnimationFrame(updateHighlightDots), { passive: true });
  document.getElementById("hlPrev").addEventListener("click", () => {
    hlTrack.scrollBy({ left: -780, behavior: "smooth" });
  });
  document.getElementById("hlNext").addEventListener("click", () => {
    hlTrack.scrollBy({ left: 780, behavior: "smooth" });
  });

  // 4. Architecture Zone Renderer
  function renderArchZone(zone) {
    document.getElementById("archBody").innerHTML = `
      <div>
        <h3>${zone.title}</h3>
        <p>${zone.desc}</p>
      </div>
      <div class="arch-stats">
        ${zone.stats.map((s) => `<div class="arch-stat-item"><strong>${s.val}</strong><span>${s.lbl}</span></div>`).join("")}
      </div>
    `;
  }

  // 5. Select Product
  function selectProduct(productId, scrollTop = false) {
    const p = window.KAPRA_PRODUCTS[productId];
    if (!p) return;
    activeProductId = productId;
    stopAutoPlay();

    // Update active state in globalnav
    document.querySelectorAll("#productSwitcher .gn-prod-btn").forEach((btn) => {
      const isAct = btn.dataset.product === productId;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
    });

    const url = new URL(window.location);
    url.searchParams.set("product", productId);
    window.history.replaceState({}, "", url);

    // Localnav & Hero
    document.getElementById("localNavTitle").textContent = p.name;
    document.getElementById("localNavCat").textContent = p.category;
    document.getElementById("heroName").textContent = p.name;
    document.getElementById("heroHeadline").textContent = p.heroHeadline;
    document.getElementById("heroLead").textContent = p.heroLead;
    const heroImg = document.getElementById("heroImg");
    heroImg.src = withV(p.heroImg);
    heroImg.alt = `${p.name} — ${p.category}`;

    // Highlights Carousel
    hlTrack.innerHTML = p.highlights
      .map(
        (h) => `
        <article class="hl-card">
          <div class="hl-top">
            <p class="hl-copy"><strong>${h.lead}</strong> ${h.body}</p>
            <div class="hl-stat">
              <strong>${h.stat}</strong>
              <span>${h.statSub}</span>
            </div>
          </div>
          <div class="hl-img-box">
            <img src="${withV(h.img)}" alt="${h.lead}" loading="lazy" />
          </div>
        </article>`
      )
      .join("");
    hlDots.innerHTML = p.highlights
      .map((_, i) => `<button class="c-dot ${i === 0 ? "active" : ""}" data-idx="${i}" type="button" aria-label="Kart ${i + 1}"></button>`)
      .join("");
    hlDots.querySelectorAll(".c-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const card = hlTrack.querySelectorAll(".hl-card")[Number(dot.dataset.idx)];
        if (card) card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    });
    hlTrack.scrollTo({ left: 0 });

    // Design & Interactive Angle Viewer
    document.getElementById("designTitle").textContent = p.designTitle;
    document.getElementById("designLead").textContent = p.designLead;
    document.getElementById("designBody").textContent = p.designBody;
    const viewerImg = document.getElementById("viewerImg");
    const viewerCap = document.getElementById("viewerCaption");
    const viewTabs = document.getElementById("viewTabs");
    viewerImg.src = withV(p.views[0].src);
    viewerCap.textContent = p.views[0].cap;
    viewTabs.innerHTML = p.views
      .map((v, i) => `<button class="seg-btn ${i === 0 ? "active" : ""}" data-idx="${i}" type="button">${v.label}</button>`)
      .join("");
    viewTabs.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        viewTabs.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const vw = p.views[Number(btn.dataset.idx)];
        viewerImg.style.opacity = "0.25";
        setTimeout(() => {
          viewerImg.src = withV(vw.src);
          viewerCap.textContent = vw.cap;
          viewerImg.style.opacity = "1";
        }, 120);
      });
    });

    // Cinema Exploded View
    document.getElementById("explodedTitle").textContent = p.explodedTitle;
    document.getElementById("explodedSub").textContent = p.explodedSub;
    getFramesFor(productId, p.framesBase);
    drawFrame(0);

    // Architecture & Bento
    document.getElementById("archEyebrow").textContent = p.archEyebrow;
    document.getElementById("archTitle").textContent = p.archTitle;
    const archTabs = document.getElementById("archTabs");
    archTabs.innerHTML = p.archZones
      .map((z, i) => `<button class="seg-btn ${i === 0 ? "active" : ""}" data-idx="${i}" type="button">${z.tab}</button>`)
      .join("");
    archTabs.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        archTabs.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderArchZone(p.archZones[Number(btn.dataset.idx)]);
      });
    });
    renderArchZone(p.archZones[0]);

    document.getElementById("bentoGrid").innerHTML = p.bento
      .map(
        (b) => `
        <article class="bento-card">
          <div class="bento-metric">
            <strong>${b.stat}</strong>
            <span>${b.label}</span>
          </div>
          <p class="bento-copy"><strong>${b.lead}</strong> ${b.text}</p>
        </article>`
      )
      .join("");

    // Technical Specs Table
    document.getElementById("specsTitle").textContent = `${p.name} teknik özeti.`;
    document.getElementById("specsBody").innerHTML = p.specs
      .map(
        (s) => `
        <div class="spec-row">
          <div class="spec-cat">${s.cat}</div>
          <ul class="spec-list">
            ${s.rows.map((r) => `<li>${r}</li>`).join("")}
          </ul>
        </div>`
      )
      .join("");

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Subtle, restrained Apple fade-in on hero
    gsap.fromTo(
      ".hero-headline, .hero-img, .hero-lead",
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: "power2.out" }
    );
  }

  // Product switcher listeners (top bar + footer)
  document.querySelectorAll("#productSwitcher .gn-prod-btn, #footerProductLinks button").forEach((btn) => {
    btn.addEventListener("click", () => selectProduct(btn.dataset.product, true));
  });

  // Specs toggle
  const specsToggle = document.getElementById("specsToggle");
  const specsBody = document.getElementById("specsBody");
  const specsToggleLabel = document.getElementById("specsToggleLabel");
  specsToggle.addEventListener("click", () => {
    const isOpen = !specsBody.hidden;
    specsBody.hidden = isOpen;
    specsToggle.setAttribute("aria-expanded", String(!isOpen));
    specsToggleLabel.textContent = isOpen ? "Tümünü göster" : "Gizle";
  });

  // Boot from URL param or default global_v1
  const initParam = new URLSearchParams(window.location.search).get("product");
  selectProduct(initParam && window.KAPRA_PRODUCTS[initParam] ? initParam : "global_v1", false);
})();
