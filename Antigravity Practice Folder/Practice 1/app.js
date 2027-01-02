/**
 * Minimal Portfolio — Interactive Behavior
 * Renders content from window.PORTFOLIO_DATA (data.js).
 */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const THEME_KEY = "portfolio-theme";
  let activeCategory = "All";
  let activeView = "grid";
  let lastFocusedTrigger = null;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
   * Helpers
   * --------------------------------------------------------------------- */

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url) return "";
    if (url.startsWith("#") || url.startsWith("mailto:")) return url;
    try {
      const parsed = new URL(url, window.location.origin);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function arrowUpRightSvg(className = "") {
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="8 7 17 7 17 16"></polyline></svg>`;
  }

  /**
   * Generates crisp, theme-aware minimal geometric SVG artwork for projects.
   */
  function renderProjectArt(kind) {
    const stroke = "var(--art-stroke)";
    const soft = "var(--art-stroke-soft)";
    const fill = "var(--art-fill)";

    const patterns = {
      "grid-pulse": `
        <svg viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g stroke="${soft}" stroke-width="1">
            ${Array.from({ length: 11 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="225"/>`).join("")}
            ${Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="${i * 45}" x2="400" y2="${i * 45}"/>`).join("")}
          </g>
          <rect x="80" y="45" width="120" height="90" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="200" y="90" width="120" height="90" rx="6" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4 4"/>
          <circle cx="140" cy="90" r="18" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="140" cy="90" r="4" fill="${stroke}"/>
          <line x1="80" y1="180" x2="160" y2="180" stroke="${stroke}" stroke-width="1.5"/>
        </svg>`,
      concentric: `
        <svg viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="112.5" r="92" stroke="${soft}" stroke-width="1"/>
          <circle cx="200" cy="112.5" r="70" stroke="${soft}" stroke-width="1"/>
          <circle cx="200" cy="112.5" r="48" stroke="${stroke}" stroke-width="1.15" stroke-dasharray="6 4"/>
          <circle cx="200" cy="112.5" r="26" fill="${fill}" stroke="${stroke}" stroke-width="1.25"/>
          <circle cx="200" cy="112.5" r="4" fill="${stroke}"/>
          <line x1="70" y1="112.5" x2="330" y2="112.5" stroke="${soft}" stroke-width="1"/>
          <line x1="200" y1="18" x2="200" y2="207" stroke="${soft}" stroke-width="1"/>
        </svg>`,
      "diagonal-lines": `
        <svg viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g stroke="${soft}" stroke-width="1">
            ${Array.from({ length: 14 }, (_, i) => `<line x1="${-40 + i * 36}" y1="225" x2="${120 + i * 36}" y2="0"/>`).join("")}
          </g>
          <rect x="112" y="54" width="176" height="118" rx="8" fill="var(--art-bg)" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="136" y1="86" x2="212" y2="86" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="136" y1="108" x2="262" y2="108" stroke="${soft}" stroke-width="1.5"/>
          <line x1="136" y1="126" x2="246" y2="126" stroke="${soft}" stroke-width="1.5"/>
          <line x1="136" y1="144" x2="196" y2="144" stroke="${stroke}" stroke-width="1.5" opacity="0.6"/>
        </svg>`,
      bars: `
        <svg viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="60" y1="172" x2="340" y2="172" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="60" y1="130" x2="340" y2="130" stroke="${soft}" stroke-width="1" stroke-dasharray="3 4"/>
          <line x1="60" y1="88" x2="340" y2="88" stroke="${soft}" stroke-width="1" stroke-dasharray="3 4"/>
          <rect x="82" y="114" width="28" height="58" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="128" y="80" width="28" height="92" rx="3" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="174" y="56" width="28" height="116" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
          <rect x="220" y="96" width="28" height="76" rx="3" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="266" y="70" width="28" height="102" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="312" y="128" width="14" height="44" rx="2" stroke="${soft}" stroke-width="1.1"/>
        </svg>`,
      "duotone-arc": `
        <svg viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="70" y="42" width="130" height="142" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.15"/>
          <rect x="200" y="42" width="130" height="142" rx="6" stroke="${soft}" stroke-width="1.15"/>
          <circle cx="200" cy="113" r="46" stroke="${stroke}" stroke-width="1.2"/>
          <path d="M200 67 A46 46 0 0 0 200 159 Z" fill="${stroke}" opacity="0.22"/>
          <circle cx="200" cy="113" r="5" fill="${stroke}"/>
        </svg>`,
      nodes: `
        <svg viewBox="0 0 400 225" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g stroke="${soft}" stroke-width="1.2">
            <line x1="88" y1="152" x2="156" y2="82"/>
            <line x1="156" y1="82" x2="236" y2="128"/>
            <line x1="236" y1="128" x2="312" y2="68"/>
            <line x1="156" y1="82" x2="252" y2="60"/>
            <line x1="236" y1="128" x2="300" y2="164"/>
            <line x1="88" y1="152" x2="236" y2="128" stroke-dasharray="4 4"/>
          </g>
          <circle cx="88" cy="152" r="9" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="156" cy="82" r="12" fill="var(--art-bg)" stroke="${stroke}" stroke-width="1.3"/>
          <circle cx="156" cy="82" r="3.5" fill="${stroke}"/>
          <circle cx="236" cy="128" r="10" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="252" cy="60" r="6" fill="var(--art-bg)" stroke="${stroke}" stroke-width="1.1"/>
          <circle cx="312" cy="68" r="8" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="300" cy="164" r="6" fill="var(--art-bg)" stroke="${stroke}" stroke-width="1.1"/>
        </svg>`,
    };

    return patterns[kind] || patterns["grid-pulse"];
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  async function copyEmail() {
    const email = DATA.profile.email;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      showToast(`Copied ${email}`);
    } catch {
      showToast(`Email: ${email}`);
    }
  }

  /* ------------------------------------------------------------------------
   * Theme toggle
   * --------------------------------------------------------------------- */

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", resolved);

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      const isLight = resolved === "light";
      toggle.setAttribute("aria-pressed", String(isLight));
      toggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", resolved === "light" ? "#fafafa" : "#0b0b0d");
    }
  }

  function initThemeToggle() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current);

    const toggle = document.getElementById("theme-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Render Sections
   * --------------------------------------------------------------------- */

  function renderProfile() {
    const p = DATA.profile;
    document.title = `${p.shortName} — ${p.role.includes("Developer") ? "Software Developer" : p.role}`;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText("brand-monogram", p.monogram);
    setText("status-text", p.status);
    setText("hero-eyebrow", `${p.name} — ${p.role}`);
    setText("hero-title", p.headline);
    setText("hero-bio", p.bio);
    setText("contact-email-text", p.email);
    setText("contact-heading", DATA.contact.heading);
    setText("contact-subtext", DATA.contact.subtext);
    setText("footer-note", `© ${p.year} ${p.shortName}`);

    const emailLink = document.getElementById("contact-email-link");
    if (emailLink) {
      emailLink.href = `mailto:${p.email}`;
    }

    const statusPill = document.getElementById("status-pill");
    if (statusPill && !p.statusActive) {
      const dot = statusPill.querySelector(".status-dot");
      if (dot) dot.style.animation = "none";
    }

    const metaEl = document.getElementById("hero-meta");
    if (metaEl) {
      metaEl.innerHTML = DATA.metrics
        .map(
          (m) => `
          <div class="hero-meta-item">
            <dt>${escapeHtml(m.label)}</dt>
            <dd class="${m.isClock ? "is-clock" : ""}" ${m.isClock ? 'id="local-clock"' : ""}>${escapeHtml(m.value)}</dd>
          </div>`
        )
        .join("");
    }
  }

  function startLocalClock() {
    const tz = DATA.profile.timezone || "Asia/Manila";
    const update = () => {
      const clock = document.getElementById("local-clock");
      if (!clock) return;
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        clock.textContent = formatted;
      } catch {
        clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
    };
    update();
    window.setInterval(update, 30_000);
  }

  function getCategories() {
    const cats = new Set(["All"]);
    DATA.projects.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return Array.from(cats);
  }

  function renderFilters() {
    const container = document.getElementById("project-filters");
    if (!container) return;

    const categories = getCategories();
    container.innerHTML = categories
      .map((cat) => {
        const count =
          cat === "All"
            ? DATA.projects.length
            : DATA.projects.filter((p) => p.category === cat).length;
        const isActive = cat === activeCategory;
        return `
          <button
            type="button"
            class="filter-btn ${isActive ? "is-active" : ""}"
            data-category="${escapeHtml(cat)}"
            aria-pressed="${isActive}"
          >
            ${escapeHtml(cat)}<span class="filter-count">${count}</span>
          </button>`;
      })
      .join("");

    container.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category || "All";
        renderFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const container = document.getElementById("projects-container");
    if (!container) return;

    container.setAttribute("data-view", activeView);

    const filtered =
      activeCategory === "All"
        ? DATA.projects
        : DATA.projects.filter((p) => p.category === activeCategory);

    container.innerHTML = filtered
      .map((project) => {
        const visibleTags = project.stack.slice(0, 3);
        return `
          <button
            type="button"
            class="project-card"
            data-project-id="${escapeHtml(project.id)}"
            aria-label="Open details for ${escapeHtml(project.title)}"
          >
            <div class="project-art" aria-hidden="true">
              ${renderProjectArt(project.art)}
            </div>
            <div class="project-body">
              <div class="project-top">
                <span>${escapeHtml(project.index)} / ${escapeHtml(project.category)}</span>
                <span>${escapeHtml(project.year)}</span>
              </div>
              <div class="project-main-info">
                <div class="project-title-row">
                  <h3 class="project-title">${escapeHtml(project.title)}</h3>
                  ${arrowUpRightSvg("project-arrow")}
                </div>
                <p class="project-tagline">${escapeHtml(project.tagline)}</p>
              </div>
              <div class="project-tags">
                ${visibleTags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
              </div>
              <span class="project-list-arrow" aria-hidden="true">${arrowUpRightSvg("btn-icon")}</span>
            </div>
          </button>`;
      })
      .join("");

    container.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", () => {
        openModal(card.dataset.projectId, card);
      });
    });
  }

  function initViewToggle() {
    const buttons = document.querySelectorAll(".view-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        if (view !== "grid" && view !== "list") return;
        activeView = view;
        buttons.forEach((b) => {
          const active = b.dataset.view === activeView;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderProjects();
      });
    });
  }

  function renderAbout() {
    const lead = document.getElementById("about-lead");
    const paragraphs = document.getElementById("about-paragraphs");
    const principles = document.getElementById("principles-list");
    const skills = document.getElementById("skills-panel");

    if (lead) lead.textContent = DATA.about.heading;
    if (paragraphs) {
      paragraphs.innerHTML = DATA.about.paragraphs
        .map((text) => `<p>${escapeHtml(text)}</p>`)
        .join("");
    }
    if (principles) {
      principles.innerHTML = DATA.about.principles
        .map(
          (item) => `
          <div class="principle-item">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.desc)}</p>
          </div>`
        )
        .join("");
    }
    if (skills) {
      skills.innerHTML = DATA.skills
        .map(
          (group) => `
          <div class="skill-group">
            <h3 class="skill-group-title">${escapeHtml(group.group)}</h3>
            <div class="skill-items">
              ${group.items.map((item) => `<span class="skill-chip">${escapeHtml(item)}</span>`).join("")}
            </div>
          </div>`
        )
        .join("");
    }
  }

  function renderExperience() {
    const timeline = document.getElementById("timeline");
    if (!timeline) return;

    timeline.innerHTML = DATA.experience
      .map(
        (entry) => `
        <li class="timeline-item reveal">
          <div class="timeline-period">${escapeHtml(entry.period)}</div>
          <div class="timeline-content">
            <div class="timeline-header">
              <h3 class="timeline-role">${escapeHtml(entry.role)}</h3>
              <span class="timeline-type">${escapeHtml(entry.type)}</span>
            </div>
            <p class="timeline-org">${escapeHtml(entry.org)}</p>
            <p class="timeline-desc">${escapeHtml(entry.description)}</p>
          </div>
        </li>`
      )
      .join("");
  }

  function renderSocials() {
    const row = document.getElementById("social-row");
    if (!row) return;

    row.innerHTML = DATA.socials
      .map((item) => {
        const href = safeUrl(item.url);
        const isExternal = href.startsWith("http");
        return `
          <a
            href="${escapeHtml(href)}"
            class="social-link"
            ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}
          >
            ${escapeHtml(item.label)}
            ${arrowUpRightSvg()}
          </a>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
   * Project Modal
   * --------------------------------------------------------------------- */

  function openModal(projectId, triggerEl) {
    const project = DATA.projects.find((p) => p.id === projectId);
    const modal = document.getElementById("project-modal");
    if (!project || !modal) return;

    lastFocusedTrigger = triggerEl || document.activeElement;

    document.getElementById("modal-index").textContent = project.index;
    document.getElementById("modal-category").textContent = project.category;
    document.getElementById("modal-year").textContent = project.year;
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-tagline").textContent = project.tagline;
    document.getElementById("modal-summary").textContent = project.summary;
    document.getElementById("modal-role").textContent = project.role;
    document.getElementById("modal-art").innerHTML = renderProjectArt(project.art);

    document.getElementById("modal-stack").innerHTML = project.stack
      .map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`)
      .join("");

    document.getElementById("modal-highlights").innerHTML = project.highlights
      .map((point) => `<li>${escapeHtml(point)}</li>`)
      .join("");

    const linksWrap = document.getElementById("modal-links");
    const linkButtons = [];
    const liveUrl = safeUrl(project.links?.live);
    const sourceUrl = safeUrl(project.links?.source);

    if (liveUrl) {
      linkButtons.push(
        `<a href="${escapeHtml(liveUrl)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Live Demo ${arrowUpRightSvg("btn-icon")}</a>`
      );
    }
    if (sourceUrl) {
      linkButtons.push(
        `<a href="${escapeHtml(sourceUrl)}" class="btn ${liveUrl ? "btn-secondary" : "btn-primary"}" target="_blank" rel="noopener noreferrer">View Source ${arrowUpRightSvg("btn-icon")}</a>`
      );
    }
    linksWrap.innerHTML = linkButtons.join("");

    modal.hidden = false;
    document.body.classList.add("modal-open");

    const closeBtn = document.getElementById("modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const modal = document.getElementById("project-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  function initModal() {
    const modal = document.getElementById("project-modal");
    const closeBtn = document.getElementById("modal-close");
    if (!modal) return;

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });

    modal.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = modal.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Navigation, Scroll Reveal & Ambient Effects
   * --------------------------------------------------------------------- */

  function initMobileNav() {
    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-nav");
    if (!toggle || !drawer) return;

    const closeDrawer = () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      drawer.hidden = true;
    };

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeDrawer();
      } else {
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close menu");
        drawer.hidden = false;
      }
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const modal = document.getElementById("project-modal");
        if (modal && !modal.hidden) {
          closeModal();
        } else if (!drawer.hidden) {
          closeDrawer();
          toggle.focus();
        }
      }
    });
  }

  function initHeaderScrollState() {
    const header = document.getElementById("site-header");
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initActiveNavTracking() {
    const links = Array.from(document.querySelectorAll(".nav-link"));
    const sections = links
      .map((link) => {
        const id = link.getAttribute("href");
        return id && id.startsWith("#") ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targetId = `#${entry.target.id}`;
          links.forEach((l) => {
            l.classList.toggle("is-active", l.getAttribute("href") === targetId);
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  function initRevealAnimations() {
    const nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    nodes.forEach((node) => observer.observe(node));
  }

  function initSpotlight() {
    const spotlight = document.getElementById("spotlight");
    if (!spotlight) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let rafId = null;
    let nextX = 0;
    let nextY = 0;

    window.addEventListener(
      "pointermove",
      (event) => {
        nextX = event.clientX;
        nextY = event.clientY;
        if (!spotlight.classList.contains("is-visible")) {
          spotlight.classList.add("is-visible");
        }
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
          spotlight.style.setProperty("--spot-x", `${nextX}px`);
          spotlight.style.setProperty("--spot-y", `${nextY}px`);
          rafId = null;
        });
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      spotlight.classList.remove("is-visible");
    });
  }

  /* ------------------------------------------------------------------------
   * Bootstrap
   * --------------------------------------------------------------------- */

  initThemeToggle();
  renderProfile();
  renderFilters();
  renderProjects();
  renderAbout();
  renderExperience();
  renderSocials();
  startLocalClock();
  initViewToggle();
  initModal();
  initMobileNav();
  initHeaderScrollState();
  initActiveNavTracking();
  initRevealAnimations();
  initSpotlight();

  const heroCopyBtn = document.getElementById("hero-copy-email");
  const contactCopyBtn = document.getElementById("contact-copy-email");
  if (heroCopyBtn) heroCopyBtn.addEventListener("click", copyEmail);
  if (contactCopyBtn) contactCopyBtn.addEventListener("click", copyEmail);
})();
