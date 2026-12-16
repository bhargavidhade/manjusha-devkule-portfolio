(() => {
  const progressBar = document.querySelector(".scroll-progress span");
  const nav = document.querySelector(".site-nav");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const heroPhoto = document.querySelector(".hero-photo");
  const timelineTrack = document.querySelector(".timeline-track");
  const timeline = document.querySelector(".timeline");
  const form = document.getElementById("feedbackForm");
  const formStatus = document.getElementById("formStatus");
  const message = document.getElementById("message");
  const charCount = document.getElementById("charCount");

  /* Scroll progress + nav state */
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 24);

    if (timeline && timelineTrack) {
      const rect = timeline.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      const start = viewH * 0.75;
      const end = -rect.height + viewH * 0.35;
      const raw = (start - rect.top) / (start - end);
      const fill = Math.max(0, Math.min(1, raw)) * 100;
      timelineTrack.style.setProperty("--fill", `${fill}%`);
    }

    if (heroPhoto && window.scrollY < window.innerHeight) {
      const y = window.scrollY * 0.22;
      heroPhoto.style.transform = `scale(1.08) translate3d(0, ${y}px, 0)`;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  if (navToggle && navLinks && nav) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Reveal on scroll */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Character counter */
  if (message && charCount) {
    const updateCount = () => {
      const len = message.value.length;
      charCount.textContent = String(len);
      if (len > 800) {
        message.value = message.value.slice(0, 800);
        charCount.textContent = "800";
      }
    };
    message.addEventListener("input", updateCount);
    updateCount();
  }

  /* Feedback form */
  if (form && formStatus) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.hidden = true;
      formStatus.classList.remove("is-error");

      if (!form.checkValidity()) {
        formStatus.hidden = false;
        formStatus.classList.add("is-error");
        formStatus.textContent = "Please complete the required fields before sending.";
        form.reportValidity();
        return;
      }

      form.classList.add("is-sending");
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();

      window.setTimeout(() => {
        form.classList.remove("is-sending");
        form.dataset.keepStatus = "1";
        form.reset();
        formStatus.hidden = false;
        formStatus.classList.remove("is-error");
        formStatus.textContent = `Thank you, ${name}. Your feedback has been recorded locally — please also email manjusha.devkule@pccoepune.org if you need a reply.`;
        if (charCount) charCount.textContent = "0";
        const ratingDefault = form.querySelector("#r3");
        if (ratingDefault) ratingDefault.checked = true;
        delete form.dataset.keepStatus;
      }, 650);
    });

    form.addEventListener("reset", () => {
      if (form.dataset.keepStatus !== "1") {
        formStatus.hidden = true;
      }
      if (charCount) {
        window.setTimeout(() => {
          charCount.textContent = "0";
        }, 0);
      }
    });
  }
})();
