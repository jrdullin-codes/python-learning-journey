(function () {
    "use strict";

    // =========================================================================
    // 1. Theme Toggle (with localStorage persistence)
    // =========================================================================
    const root = document.documentElement;
    const themeToggle = document.getElementById("theme-toggle");

    function updateThemeMeta(theme) {
        if (!themeToggle) return;
        const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
        themeToggle.setAttribute("aria-label", label);
        themeToggle.setAttribute("title", label);
    }

    updateThemeMeta(root.getAttribute("data-theme") || "light");

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            updateThemeMeta(next);
            try {
                localStorage.setItem("portfolio-theme", next);
            } catch (e) {
                // Ignore storage restrictions
            }
        });
    }

    // =========================================================================
    // 2. Sticky Header Shadow + Active Nav Link Highlight
    // =========================================================================
    const header = document.getElementById("site-header");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    function onScroll() {
        if (header) {
            header.classList.toggle("scrolled", window.scrollY > 12);
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window && sections.length) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = "#" + entry.target.id;
                    navLinks.forEach((link) => {
                        link.classList.toggle("active", link.getAttribute("href") === id);
                    });
                });
            },
            { rootMargin: "-40% 0px -50% 0px" }
        );
        sections.forEach((sec) => navObserver.observe(sec));
    }

    // =========================================================================
    // 3. Mobile Navigation Drawer
    // =========================================================================
    const menuToggle = document.getElementById("menu-toggle");
    const mobileMenu = document.getElementById("mobile-menu");

    function closeMobileMenu() {
        if (!menuToggle || !mobileMenu) return;
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        mobileMenu.hidden = true;
    }

    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isOpen));
            menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
            mobileMenu.hidden = isOpen;
        });

        mobileMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMobileMenu);
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 980) closeMobileMenu();
        });
    }

    // =========================================================================
    // 4. Scroll Reveal + Skill Bar Animations
    // =========================================================================
    const reveals = document.querySelectorAll(".reveal");
    const skillsCard = document.querySelector(".skills-card");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("visible");
                    if (entry.target === skillsCard) {
                        entry.target.classList.add("animated");
                    }
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
        );

        reveals.forEach((el) => revealObserver.observe(el));
    } else {
        reveals.forEach((el) => el.classList.add("visible"));
        if (skillsCard) skillsCard.classList.add("animated");
    }

    // =========================================================================
    // 5. Project Filter Tabs
    // =========================================================================
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter;

            filterButtons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle("active", active);
                b.setAttribute("aria-selected", String(active));
            });

            projectCards.forEach((card) => {
                const match = filter === "all" || card.dataset.category === filter;
                card.classList.toggle("is-hidden", !match);
                if (match) {
                    card.classList.add("visible");
                }
            });
        });
    });

    // =========================================================================
    // 6. Unified Lightbox (About Gallery + Project Screenshots)
    // =========================================================================
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    const galleryTriggers = Array.from(document.querySelectorAll(".media-trigger"));
    let activeIndex = -1;
    let lastFocused = null;

    function getVisibleTriggers() {
        return galleryTriggers.filter((el) => !el.closest(".is-hidden"));
    }

    function renderLightbox(index) {
        const items = getVisibleTriggers();
        if (!items.length) return;
        activeIndex = (index + items.length) % items.length;
        const current = items[activeIndex];
        const img = current.querySelector("img");

        lightboxImg.src = current.dataset.src || (img ? img.src : "");
        lightboxImg.alt = img ? img.alt : current.dataset.title || "Preview image";
        lightboxTitle.textContent = current.dataset.title || "Image Preview";
        lightboxCaption.textContent = current.dataset.caption || "";
        lightboxCounter.textContent = `${activeIndex + 1} / ${items.length}`;
    }

    function openLightbox(trigger) {
        if (!lightbox) return;
        lastFocused = trigger;
        const items = getVisibleTriggers();
        const startIndex = items.indexOf(trigger);
        renderLightbox(startIndex >= 0 ? startIndex : 0);
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
        if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
        if (!lightbox || lightbox.hidden) return;
        lightbox.hidden = true;
        document.body.style.overflow = "";
        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
    }

    galleryTriggers.forEach((trigger) => {
        trigger.addEventListener("click", () => openLightbox(trigger));
    });

    if (lightbox) {
        lightbox.querySelectorAll("[data-close-lightbox]").forEach((el) => {
            el.addEventListener("click", closeLightbox);
        });
    }

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => renderLightbox(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderLightbox(activeIndex + 1));

    document.addEventListener("keydown", (e) => {
        if (!lightbox || lightbox.hidden) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") renderLightbox(activeIndex - 1);
        if (e.key === "ArrowRight") renderLightbox(activeIndex + 1);
    });

    // =========================================================================
    // 7. Copy Email + Toast Feedback
    // =========================================================================
    const toast = document.getElementById("toast");
    const copyEmailBtn = document.getElementById("copy-email");
    let toastTimer;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2400);
    }

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener("click", async () => {
            const value = copyEmailBtn.dataset.copy;
            try {
                await navigator.clipboard.writeText(value);
                showToast("Email copied to clipboard!");
            } catch (err) {
                const temp = document.createElement("textarea");
                temp.value = value;
                temp.setAttribute("readonly", "");
                temp.style.position = "absolute";
                temp.style.left = "-9999px";
                document.body.appendChild(temp);
                temp.select();
                document.execCommand("copy");
                document.body.removeChild(temp);
                showToast("Email copied to clipboard!");
            }

            const icon = copyEmailBtn.querySelector("i");
            if (icon) {
                icon.className = "fa-solid fa-check";
                setTimeout(() => {
                    icon.className = "fa-regular fa-copy";
                }, 1800);
            }
        });
    }

    // =========================================================================
    // 8. Dynamic Footer Year
    // =========================================================================
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
})();
