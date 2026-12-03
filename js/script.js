/* ==========================================================================
   Portofolio Ghozi Mudhaffar — Vanilla JavaScript Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  initScrollReveal(prefersReducedMotion);
  initHeroParallax(prefersReducedMotion);
  initMobileNav();
  initActiveNavTracking();
  initCopyEmail();
  initBackToTop(prefersReducedMotion);
});

/**
 * Reveal sections and cards smoothly on scroll using IntersectionObserver.
 */
function initScrollReveal(prefersReducedMotion) {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const target = entry.target;
        const delay = target.dataset.delay;
        if (delay) {
          target.style.setProperty('--reveal-delay', `${delay}ms`);
        }

        target.classList.add('is-visible');
        obs.unobserve(target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -48px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * Apply subtle vertical parallax to the Hero portrait frame while scrolling.
 */
function initHeroParallax(prefersReducedMotion) {
  const heroFrame = document.getElementById('hero-parallax');
  const heroSection = document.getElementById('hero');
  if (!heroFrame || !heroSection) return;

  let rafPending = false;

  const updateParallax = () => {
    rafPending = false;

    if (prefersReducedMotion.matches || window.innerWidth < 768) {
      heroFrame.style.setProperty('--parallax-y', '0px');
      return;
    }

    const rect = heroSection.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    const scrollProgress = Math.max(0, Math.min(window.scrollY, heroSection.offsetHeight));
    const offset = Math.round(scrollProgress * 0.08 * 10) / 10;
    const clampedOffset = Math.min(offset, 24);

    heroFrame.style.setProperty('--parallax-y', `${clampedOffset}px`);
  };

  const requestTick = () => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateParallax);
  };

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });
  updateParallax();
}

/**
 * Toggle mobile hamburger navigation with keyboard & outside-click support.
 */
function initMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!toggleBtn || !navMenu) return;

  const closeMenu = () => {
    navMenu.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Buka menu navigasi');
  };

  const openMenu = () => {
    navMenu.classList.add('is-open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', 'Tutup menu navigasi');
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (event) => {
    if (!navMenu.classList.contains('is-open')) return;
    if (!navMenu.contains(event.target) && !toggleBtn.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu();
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && navMenu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/**
 * Highlight the active section link in the floating navbar pill on scroll.
 */
function initActiveNavTracking() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  if (!navLinks.length || !sections.length) return;

  let rafPending = false;

  const setActiveLink = (activeId) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === activeId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const updateActiveSection = () => {
    rafPending = false;

    const triggerLine = window.innerHeight * 0.35;
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

    if (nearBottom) {
      setActiveLink(sections[sections.length - 1].id);
      return;
    }

    let currentSectionId = '';
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= triggerLine) {
        currentSectionId = section.id;
      }
    }

    setActiveLink(currentSectionId);
  };

  const onScroll = () => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateActiveSection);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateActiveSection();
}

/**
 * Copy email address to clipboard with toast notification and fallback.
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('copy-toast');
  if (!copyBtn || !toast) return;

  let toastTimer = null;

  const showToast = () => {
    toast.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  };

  const fallbackCopy = (text) => {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(tempInput);
    }
  };

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'gmudhaf@gmail.com';
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        fallbackCopy(email);
      }
      showToast();
    } catch {
      fallbackCopy(email);
      showToast();
    }
  });
}

/**
 * Show/hide Back to Top button and smoothly scroll back to the top.
 */
function initBackToTop(prefersReducedMotion) {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  let rafPending = false;

  const toggleVisibility = () => {
    rafPending = false;
    const shouldShow = window.scrollY > 380;
    backToTopBtn.classList.toggle('is-visible', shouldShow);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(toggleVisibility);
    },
    { passive: true }
  );

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
    });
  });

  toggleVisibility();
}
