/* ============================================================
   BDM SYSTEMS — Interactive JavaScript
============================================================ */

'use strict';

/* ── Utility ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   NAVIGATION — scroll behaviour & hamburger
============================================================ */
(function initNav() {
  const header    = $('#header');
  const hamburger = $('#hamburger');
  const navList   = $('#navList');
  const dropdownItem = $('.nav__item--dropdown');

  // Scroll: add class when scrolled
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
    updateActiveLink();
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    navList.classList.toggle('open');
    hamburger.classList.toggle('active');
    const spans = $$('span', hamburger);
    if (hamburger.classList.contains('active')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Mobile dropdown
  if (dropdownItem) {
    dropdownItem.addEventListener('click', e => {
      if (window.innerWidth <= 900) {
        dropdownItem.classList.toggle('open');
        e.preventDefault();
      }
    });
  }

  // Close nav on link click (mobile)
  $$('.nav__link, .nav__dropdown-link').forEach(link => {
    link.addEventListener('click', () => {
      navList.classList.remove('open');
      hamburger.classList.remove('active');
      $$('span', hamburger).forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  // Active link tracking
  function updateActiveLink() {
    const sections = $$('section[id]');
    const scrollY  = window.scrollY + 120;
    let current = '';
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop) current = sec.id;
    });
    $$('.nav__link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }

  updateActiveLink();
})();

/* ============================================================
   SMOOTH SCROLL
============================================================ */
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Intercept all anchor clicks with hash
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ============================================================
   ANIMATED COUNTER
============================================================ */
function animateCounter(el, target, suffix, duration = 2000) {
  const start = performance.now();
  const update = (time) => {
    const elapsed  = time - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(eased * target);
    el.textContent = value.toLocaleString('ro-RO') + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

(function initStats() {
  const statItems = $$('.stat-item');
  if (!statItems.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const num    = el.querySelector('.stat-number');
      const target = parseInt(el.dataset.value, 10);
      const suffix = el.dataset.suffix || '';
      if (num && !el.dataset.counted) {
        el.dataset.counted = true;
        animateCounter(num, target, suffix);
      }
    });
  }, { threshold: 0.5 });

  statItems.forEach(item => observer.observe(item));
})();

/* ============================================================
   SCROLL REVEAL
============================================================ */
(function initScrollReveal() {
  const revealEls = [
    '.about__grid',
    '.division__content',
    '.division__visual',
    '.process__step',
    '.project-card',
    '.testimonial-card',
    '.stat-item',
    '.contact__info',
    '.contact__form-wrapper',
    '.steico-highlight',
    '.eco-badges',
  ];

  const allReveal = $$(revealEls.join(', '));
  allReveal.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger for grid items
        const siblings = [...entry.target.parentElement.children];
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, idx * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  allReveal.forEach(el => observer.observe(el));
})();

/* ============================================================
   HERO PARTICLES
============================================================ */
(function initParticles() {
  const container = $('#particles');
  if (!container) return;

  const count = window.innerWidth < 768 ? 15 : 30;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation-duration: ${6 + Math.random() * 12}s;
      animation-delay: ${Math.random() * 8}s;
      width: ${1 + Math.random() * 3}px;
      height: ${1 + Math.random() * 3}px;
      opacity: ${0.2 + Math.random() * 0.5};
    `;
    container.appendChild(p);
  }
})();

/* ============================================================
   PROJECT FILTER
============================================================ */
(function initFilter() {
  const btns  = $$('.filter-btn');
  const cards = $$('.project-card');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.transition = 'all 0.4s ease';
        if (match) {
          card.style.display = '';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = '';
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.9)';
          setTimeout(() => { card.style.display = 'none'; }, 400);
        }
      });
    });
  });
})();

/* ============================================================
   BACK TO TOP
============================================================ */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================================
   CONTACT FORM
============================================================ */
function handleSubmit(e) {
  e.preventDefault();
  const form    = e.target;
  const btn     = form.querySelector('button[type="submit"]');
  const origText = btn.innerHTML;

  // Loading state
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Se trimite...';
  btn.disabled = true;

  // Simulate async send (replace with real API)
  setTimeout(() => {
    btn.innerHTML = origText;
    btn.disabled = false;
    form.reset();

    // Show success overlay
    const overlay = $('#formSuccess');
    if (overlay) overlay.style.display = 'flex';
  }, 1800);
}

function closeSuccess() {
  const overlay = $('#formSuccess');
  if (overlay) overlay.style.display = 'none';
}

// Close on overlay click
(function() {
  const overlay = $('#formSuccess');
  if (!overlay) return;
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeSuccess();
  });
})();

/* ============================================================
   DIVISION FEATURE HOVER EFFECTS (touch devices)
============================================================ */
(function initDivisionHovers() {
  if ('ontouchstart' in window) {
    $$('.division__feature').forEach(el => {
      el.addEventListener('touchstart', () => el.classList.add('touched'));
      el.addEventListener('touchend', () => setTimeout(() => el.classList.remove('touched'), 300));
    });
  }
})();

/* ============================================================
   HEADER TRANSPARENT → SOLID transition on load
============================================================ */
(function() {
  // Ensure header is transparent at top on load
  if (window.scrollY < 60) {
    document.querySelector('.header')?.classList.remove('scrolled');
  }
})();

/* ============================================================
   LAZY LOAD OPTIMIZATION — mark images with loading=lazy
============================================================ */
(function() {
  $$('img[data-src]').forEach(img => {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        img.src = img.dataset.src;
        io.disconnect();
      }
    });
    io.observe(img);
  });
})();

/* ============================================================
   KEYBOARD ACCESSIBILITY
============================================================ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    // Close mobile nav
    const navList = $('#navList');
    if (navList?.classList.contains('open')) {
      navList.classList.remove('open');
      $$('span', $('#hamburger')).forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
    // Close success overlay
    closeSuccess();
  }
});

/* ============================================================
   INIT LOG
============================================================ */
console.log('%c BDM Systems 🏠 ', 'background:#0d1b2a;color:#c9a84c;font-size:16px;padding:8px 16px;border-radius:4px;font-weight:bold;');
console.log('%c Website creat cu pasiune pentru cea mai bună companie de construcții sănătoase.', 'color:#6b6460;font-size:12px;');
