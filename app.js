/* ==========================================================================
   Hidden Dimension — Shipped Titles Data, Category Metadata, Modal & Form
   ========================================================================== */

(function initApp() {
  const CATEGORY_META = {
    Multiplayer: {
      platforms: ["iOS", "Android", "PC"],
      scope: "Full-cycle development, netcode and live ops",
      blurb:
        "Cross-play online title with server-authoritative matchmaking, progression and seasonal content.",
    },
    Casino: {
      platforms: ["iOS", "Android", "Web"],
      scope: "Full-cycle development, art production and economy",
      blurb:
        "Social casino product with server-side RNG, currency economy and live event tooling.",
    },
    Racing: {
      platforms: ["iOS", "Android"],
      scope: "Full-cycle development and performance work",
      blurb:
        "Arcade racing title with tuned handling, track progression and 60fps work on mid-tier devices.",
    },
    Kids: {
      platforms: ["iOS", "Android"],
      scope: "Full-cycle development and art production",
      blurb:
        "Kid-safe interactive title built on simple touch loops, no third-party ads and strict privacy defaults.",
    },
    War: {
      platforms: ["iOS", "Android", "PC"],
      scope: "Full-cycle development",
      blurb:
        "Combat title with squad systems, progression and real-time multiplayer sessions.",
    },
    Puzzle: {
      platforms: ["iOS", "Android", "Web"],
      scope: "Full-cycle development",
      blurb:
        "Puzzle title with hand-built level curves, hint systems and retention-tuned progression.",
    },
  };

  const GAMES = [
    { title: "Battle Royale", category: "War", year: "2023", image: "assets/img/g2.jpg" },
    { title: "Royal Casino Slots", category: "Casino", year: "2022", image: "assets/img/casino1.jpeg" },
    { title: "Vegas Nights", category: "Casino", year: "2022", image: "assets/img/casino2.jpg" },
    { title: "Jackpot Paradise", category: "Casino", year: "2021", image: "assets/img/casino3.png" },
    { title: "Princess Fashion Studio", category: "Kids", year: "2023", image: "assets/img/kids1.jpg" },
    { title: "Candy Kingdom", category: "Kids", year: "2022", image: "assets/img/kids2.png" },
    { title: "Dino World", category: "Kids", year: "2022", image: "assets/img/kids3.jpg" },
    { title: "Turbo Racing Pro", category: "Racing", year: "2023", image: "assets/img/racing1.jpg" },
    { title: "Street Drift", category: "Racing", year: "2022", image: "assets/img/racing2.jpg" },
    { title: "Speed Champions", category: "Racing", year: "2021", image: "assets/img/racing3.png" },
    { title: "Battle Arena", category: "War", year: "2022", image: "assets/img/war1.jpg" },
    { title: "Combat Strike", category: "War", year: "2021", image: "assets/img/war2.jpg" },
    { title: "War Commander", category: "War", year: "2021", image: "assets/img/war3.png" },
    { title: "Mind Puzzles", category: "Puzzle", year: "2022", image: "assets/img/puzzle1.jpg" },
    { title: "Brain Teasers", category: "Puzzle", year: "2021", image: "assets/img/puzzle2.jpg" },
    { title: "Logic Quest", category: "Puzzle", year: "2021", image: "assets/img/puzzle3.jpg" },
  ];

  // Navbar scroll glassmorphism & mobile drawer
  const navbar = document.getElementById("navbar");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function updateNavbar() {
    if (!navbar) return;
    navbar.classList.toggle("scrolled", window.scrollY > 50);
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Animated stat counters (2s linear count-up on first scroll into view)
  function startStatCounters(container) {
    container.querySelectorAll("[data-count-to]").forEach((el) => {
      if (el.dataset.counted === "true") return;
      el.dataset.counted = "true";

      const target = parseInt(el.getAttribute("data-count-to") || "0", 10);
      const suffix = el.getAttribute("data-count-suffix") || "";
      const duration = 2000;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        el.textContent = `${Math.floor(progress * target)}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      }

      requestAnimationFrame(tick);
    });
  }

  // Reveal-on-scroll observer
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            setTimeout(() => entry.target.classList.add("is-settled"), 1100);
            if (entry.target.classList.contains("stats-grid")) {
              startStatCounters(entry.target);
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add("is-visible", "is-settled");
      if (el.classList.contains("stats-grid")) startStatCounters(el);
    });
  }

  // Shipped Titles Grid & Filtering
  const gamesGrid = document.getElementById("gamesGrid");
  const filterPills = document.querySelectorAll(".filter-pill");
  let activeCategory = "All";

  function renderGames(category) {
    if (!gamesGrid) return;
    const filtered =
      category === "All" ? GAMES : GAMES.filter((game) => game.category === category);

    gamesGrid.innerHTML = "";
    filtered.forEach((game, idx) => {
      const meta = CATEGORY_META[game.category];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "game-card";
      card.style.setProperty("--card-index", String(idx));
      card.setAttribute("aria-label", `${game.title} (${game.category})`);

      card.innerHTML = `
        <img src="${game.image}" alt="${game.title}" class="game-card-img" loading="lazy" />
        <div class="game-card-overlay"></div>
        <div class="game-card-info">
          <div class="game-card-meta">
            <span class="meta-pill">${game.category}</span>
            <span class="meta-year">${game.year}</span>
          </div>
          <h3 class="game-title">${game.title}</h3>
          <div class="game-card-footer">
            <span class="game-platforms">${meta.platforms.join(" · ")}</span>
            <span class="game-view-cta">
              View project
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </span>
          </div>
        </div>
      `;

      card.addEventListener("click", () => openGameModal(game));
      gamesGrid.appendChild(card);
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const nextCategory = pill.getAttribute("data-category") || "All";
      if (nextCategory === activeCategory) return;
      activeCategory = nextCategory;

      filterPills.forEach((btn) => {
        const isCurrent = btn === pill;
        btn.classList.toggle("active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      renderGames(activeCategory);
    });
  });

  renderGames("All");

  // Project Details Popup Modal (matches reference G9)
  const gameModal = document.getElementById("gameModal");
  const gameModalImg = document.getElementById("gameModalImg");
  const gameModalCategory = document.getElementById("gameModalCategory");
  const gameModalYear = document.getElementById("gameModalYear");
  const gameModalTitle = document.getElementById("gameModalTitle");
  const gameModalDesc = document.getElementById("gameModalDesc");
  const gameModalPlatforms = document.getElementById("gameModalPlatforms");
  const gameModalScope = document.getElementById("gameModalScope");
  const gameModalInquireBtn = document.getElementById("gameModalInquireBtn");

  function openGameModal(game) {
    const meta = CATEGORY_META[game.category];
    if (!gameModal || !meta) return;

    if (gameModalImg) {
      gameModalImg.src = game.image;
      gameModalImg.alt = game.title;
    }
    if (gameModalCategory) gameModalCategory.textContent = game.category;
    if (gameModalYear) gameModalYear.textContent = game.year;
    if (gameModalTitle) gameModalTitle.textContent = game.title;
    if (gameModalDesc) gameModalDesc.textContent = game.hook || meta.blurb;
    if (gameModalPlatforms) gameModalPlatforms.textContent = meta.platforms.join(", ");
    if (gameModalScope) gameModalScope.textContent = meta.scope;

    gameModal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeGameModal() {
    if (!gameModal) return;
    gameModal.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeGameModal);
  });

  if (gameModal) {
    gameModal.addEventListener("click", (e) => {
      if (e.target === gameModal) closeGameModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeGameModal();
  });

  if (gameModalInquireBtn) {
    gameModalInquireBtn.addEventListener("click", () => {
      closeGameModal();
    });
  }

  // Contact Form Validation & Feedback
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = (document.getElementById("contactName").value || "").trim();
      const email = (document.getElementById("contactEmail").value || "").trim();
      const message = (document.getElementById("contactMessage").value || "").trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || !message) {
        formStatus.className = "form-status error";
        formStatus.textContent = "Please fill in your name, a valid email address, and your message.";
        return;
      }

      formStatus.className = "form-status success";
      formStatus.textContent =
        "Thanks, your message is with us. We reply within one business day.";
      contactForm.reset();
    });
  }
})();
