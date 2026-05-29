/**
 * PROJECT SCRIPT BASE
 * Handles dynamic configuration, navigation, and core UI tasks.
 */

const initApp = () => {
  // Dynamic Configuration Implementation
  if (typeof CONFIG !== "undefined") {
    const updateElements = (selector, value, isLink = false) => {
      document.querySelectorAll(selector).forEach((el) => {
        if (isLink) {
          el.href = value || "#";
          if (value && value !== "#") {
            el.target = "_blank";
            el.rel = "noopener noreferrer";
          }
        } else if (el.tagName === "IMG") {
          el.src = value.trim();
        } else if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
          el.value = value;
        } else {
          el.textContent = value;
        }
      });
    };

    // Automatic DEX/BUY Link Generation (Ethereum) — runs only once CA is set
    const ca = 0x7195a1b18b3c031be3b23a36893ffa0b9e611420;

    if (ca && ca !== "0x7195a1B18B3C031be3b23A36893FFA0B9e611420") {
      if (!CONFIG.BUY || CONFIG.BUY === "https://app.uniswap.org/") {
        CONFIG.BUY = `https://app.uniswap.org/#/swap?outputCurrency=${ca}`;
      }
      if (!CONFIG.DEXTOOLS || CONFIG.DEXTOOLS === "https://www.dextools.io/") {
        CONFIG.DEXTOOLS = `https://www.dextools.io/app/en/ether/pair-explorer/${ca}`;
      }
      if (
        !CONFIG.DEXSCREENER ||
        CONFIG.DEXSCREENER === "https://dexscreener.com/"
      ) {
        CONFIG.DEXSCREENER = `https://dexscreener.com/ethereum/${ca}`;
      }
    }

    // Apply Configuration to DOM
    updateElements(".config-name", CONFIG.NAME);
    updateElements(".config-ticker", CONFIG.TICKER);
    updateElements(".config-supply", CONFIG.SUPPLY);
    updateElements(".config-ca", CONFIG.CA);
    updateElements(".config-chain", CONFIG.CHAIN);
    updateElements(".config-buy-link", CONFIG.BUY, true);
    updateElements(".config-tg-link", CONFIG.TG, true);
    updateElements(".config-x-link", CONFIG.X, true);
    updateElements(".config-dex-link", CONFIG.DEXTOOLS, true);
    updateElements(".config-dexscreener-link", CONFIG.DEXSCREENER, true);
    updateElements(".config-logo", CONFIG.ASSETS.logo);

    // Update CSS Design System from CONFIG
    if (CONFIG.COLORS || CONFIG.FONTS) {
      const root = document.documentElement;
      if (CONFIG.COLORS) {
        Object.keys(CONFIG.COLORS).forEach((key) => {
          const cssVar = "--primary-" + key;
          if (key === "background")
            root.style.setProperty("--bg-light", CONFIG.COLORS[key]);
          else if (key === "text")
            root.style.setProperty("--text-color", CONFIG.COLORS[key]);
          else root.style.setProperty(cssVar, CONFIG.COLORS[key]);
        });
      }
      if (CONFIG.FONTS) {
        if (CONFIG.FONTS.primary)
          root.style.setProperty("--font-primary", CONFIG.FONTS.primary);
        if (CONFIG.FONTS.accent)
          root.style.setProperty("--font-accent", CONFIG.FONTS.accent);
      }
    }
  }

  // Contract Copy Link Logic
  window.copyCA = function () {
    const caEl = document.querySelector(".config-ca");
    const caText = caEl ? caEl.value || caEl.innerText : "";
    navigator.clipboard.writeText(caText).then(() => {
      const badge = document.querySelector(".copy-badge");
      if (badge) {
        const original = badge.innerText;
        badge.innerText = "Copied!";
        setTimeout(() => (badge.innerText = original), 2000);
      }
    });
  };

  // Navigation and Mobile Menu
  const mobileToggle = document.getElementById("mobile-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navMenuClose = document.getElementById("nav-menu-close");

  if (mobileToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove("active");
      mobileToggle.classList.remove("active");
      document.body.classList.remove("menu-open");
    };
    const openMenu = () => {
      navMenu.classList.add("active");
      mobileToggle.classList.add("active");
      document.body.classList.add("menu-open");
    };
    mobileToggle.addEventListener("click", () => {
      if (navMenu.classList.contains("active")) closeMenu();
      else openMenu();
    });
    if (navMenuClose) navMenuClose.addEventListener("click", closeMenu);

    document.querySelectorAll(".nav-menu a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // Navbar transparent → opaque-pill on scroll
  const navbar = document.querySelector(".navbar");
  if (navbar) {
    const onScroll = () =>
      navbar.classList.toggle("scrolled", window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    onScroll();
  }

  // Scroll-reveal: add .is-visible when element enters viewport
  const revealEls = document.querySelectorAll(
    ".reveal, .reveal-l, .reveal-r, .reveal-up"
  );
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    // Fallback: mark visible immediately
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Snowball hit on click — native CSS particle burst at click position
  const PARTICLE_COUNT = 14;
  const spawnSnowball = (x, y) => {
    const wrap = document.createElement("div");
    wrap.className = "snowball-hit";
    wrap.style.left = x + "px";
    wrap.style.top = y + "px";

    const core = document.createElement("span");
    core.className = "snowball-core";
    wrap.appendChild(core);

    const ring = document.createElement("span");
    ring.className = "snowball-ring";
    wrap.appendChild(ring);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = document.createElement("span");
      p.className = "snowball-flake";
      const angle =
        (Math.PI * 2 * i) / PARTICLE_COUNT + (Math.random() - 0.5) * 0.6;
      const dist = 40 + Math.random() * 50;
      const size = 4 + Math.random() * 6;
      p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      p.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      p.style.setProperty("--fall", 20 + Math.random() * 20 + "px");
      p.style.setProperty("--size", size + "px");
      p.style.setProperty("--delay", Math.random() * 60 + "ms");
      wrap.appendChild(p);
    }

    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1100);
  };
  document.addEventListener("click", (e) =>
    spawnSnowball(e.clientX, e.clientY)
  );
  document.addEventListener("dblclick", (e) => {
    spawnSnowball(e.clientX + 6, e.clientY - 4);
  });
};

// Hybrid Loader Initialization
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", initApp);
else initApp();
