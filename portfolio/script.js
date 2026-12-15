/* ==========================================================================
   Portfolio Animations & Interactions — Sree Aadhithya N
   Uses GSAP 3 + ScrollTrigger, respects prefers-reduced-motion.
   ========================================================================== */

(function initPortfolio() {
  const skipBtn = document.getElementById("skip-intro");
  const progressFill = document.getElementById("scroll-progress-fill");
  const scrollAvatar = document.getElementById("scroll-avatar");

  const hideSkipButton = () => {
    if (skipBtn) {
      skipBtn.classList.add("is-hidden");
    }
  };

  // Fallback scroll progress update when reduced-motion is on or GSAP is unavailable
  const updateProgressStatic = () => {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    const pct = `${(ratio * 100).toFixed(2)}%`;
    if (progressFill) progressFill.style.height = pct;
    if (scrollAvatar) scrollAvatar.style.top = pct;
  };

  // If GSAP did not load, ensure skip button hides and static progress rail works
  if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
    hideSkipButton();
    window.addEventListener("scroll", updateProgressStatic, { passive: true });
    updateProgressStatic();
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  // Reduced motion: skip intro immediately and keep static scroll indicator
  mm.add("(prefers-reduced-motion: reduce)", () => {
    hideSkipButton();
    window.addEventListener("scroll", updateProgressStatic, { passive: true });
    updateProgressStatic();

    return () => {
      window.removeEventListener("scroll", updateProgressStatic);
    };
  });

  // Full animation experience when motion is allowed
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // ------------------------------------------------------------------
    // 1. Opening Sequence (~3 seconds, skippable)
    // ------------------------------------------------------------------
    const introTl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: hideSkipButton,
    });

    gsap.set(".hero-letter", { yPercent: 115, opacity: 0 });
    gsap.set("#hero-cutout", { y: 90, opacity: 0 });
    gsap.set("#hero-name-script", { clipPath: "inset(0 100% 0 0)" });
    gsap.set("#hero-name-bold", { clipPath: "inset(0 100% 0 0)" });
    gsap.set([".hero__role", ".hero__tagline-col", ".hero__topbar"], {
      y: 18,
      opacity: 0,
    });

    introTl
      // Letters of "PORTFOLIO" rise
      .to(".hero-letter", {
        yPercent: 0,
        opacity: 1,
        duration: 0.78,
        stagger: 0.055,
      })
      // Cut-out slides up over the letters
      .to(
        "#hero-cutout",
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
        },
        0.55
      )
      // Name writes itself (script first, then bold surname)
      .to(
        "#hero-name-script",
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.85,
          ease: "power2.inOut",
        },
        1.15
      )
      .to(
        "#hero-name-bold",
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.75,
          ease: "power2.out",
        },
        1.7
      )
      // Role, tagline, and top badge settle cleanly before ~3.0s
      .to(
        [".hero__topbar", ".hero__tagline-col", ".hero__role"],
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
        },
        2.15
      );

    const completeIntroNow = () => {
      if (introTl.progress() < 1) {
        introTl.progress(1);
      }
      hideSkipButton();
    };

    if (skipBtn) {
      skipBtn.addEventListener("click", completeIntroNow);
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        completeIntroNow();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // ------------------------------------------------------------------
    // 2. Scroll Progress Line + Moving Avatar
    // ------------------------------------------------------------------
    if (progressFill && scrollAvatar) {
      gsap.to(progressFill, {
        height: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
        },
      });

      gsap.to(scrollAvatar, {
        top: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15,
        },
      });
    }

    // ------------------------------------------------------------------
    // 3. Parallax on Photos
    // ------------------------------------------------------------------
    gsap.to(".hero__cutout", {
      yPercent: -10,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.fromTo(
      ".about__photo",
      { yPercent: 6 },
      {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: "#about",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );

    // ------------------------------------------------------------------
    // 4. Diagonal Wipe Reveal on Photo 2 (Hero -> About transition)
    // ------------------------------------------------------------------
    gsap.fromTo(
      "#photo2-wipe",
      {
        clipPath: "polygon(0 0, 12% 0, 0 28%, 0 0)",
      },
      {
        clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#about",
          start: "top 82%",
          end: "top 30%",
          scrub: 0.65,
        },
      }
    );

    // ------------------------------------------------------------------
    // 5. Sliding Bands & Section Reveals
    // ------------------------------------------------------------------
    gsap.from(".explore__nav-col", {
      x: -36,
      opacity: 0,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#explore",
        start: "top 78%",
        once: true,
      },
    });

    gsap.from(".explore__center-col", {
      scale: 0.9,
      opacity: 0,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#explore",
        start: "top 78%",
        once: true,
      },
    });

    gsap.from(".explore__meta-col", {
      x: 36,
      opacity: 0,
      duration: 0.85,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#explore",
        start: "top 78%",
        once: true,
      },
    });

    gsap.from(".about__text-col > *", {
      y: 26,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#about",
        start: "top 75%",
        once: true,
      },
    });

    gsap.from(".skill-group", {
      x: (idx) => (idx % 2 === 0 ? -30 : 30),
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#skills",
        start: "top 76%",
        once: true,
      },
    });

    // ------------------------------------------------------------------
    // 6. Project Cards Rising In
    // ------------------------------------------------------------------
    gsap.from(".project-card", {
      y: 52,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#projects",
        start: "top 76%",
        once: true,
      },
    });

    // Experience, Achievements, and Education sliding reveals
    gsap.from(".timeline-item", {
      x: -28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#experience",
        start: "top 76%",
        once: true,
      },
    });

    gsap.from(".achievement-card", {
      x: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#experience",
        start: "top 76%",
        once: true,
      },
    });

    gsap.from(".edu-card", {
      y: 34,
      opacity: 0,
      duration: 0.7,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#education",
        start: "top 78%",
        once: true,
      },
    });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (skipBtn) {
        skipBtn.removeEventListener("click", completeIntroNow);
      }
    };
  });
})();
