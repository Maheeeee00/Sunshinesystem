/* ================================================================
   SUNSOLAR — Animation Engine
   Scroll Reveal + Counter Animation + Particle + Misc
   ================================================================ */

(function() {
  'use strict';

  /* ── SCROLL REVEAL ── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('revealed');
          revealObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  /* ── COUNTER ANIMATION ── */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target || el.textContent.replace(/[^0-9.]/g, ''));
    const suffix = el.dataset.suffix || el.textContent.replace(/[0-9.]/g, '');
    const duration = 2000;
    const startTime = performance.now();
    const isDecimal = target % 1 !== 0;

    function update(now) {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = target * eased;
      el.textContent = (isDecimal ? current.toFixed(1) : Math.round(current)) + suffix;
      if (elapsed < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const counterEls = document.querySelectorAll('.stat-num, [data-counter]');
  if ('IntersectionObserver' in window) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          countObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counterEls.forEach(el => {
      const val = el.textContent.trim();
      const num = parseFloat(val.replace(/[^0-9.]/g, ''));
      const suffix = val.replace(/[0-9.]/g, '');
      el.dataset.target = num;
      el.dataset.suffix = suffix;
      countObs.observe(el);
    });
  }

  /* ── STICKY HEADER ── */
  const header = document.querySelector('.header');
  if (header) {
    let lastY = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 60);
      lastY = y;
    }, { passive: true });
  }

  /* ── ANNOUNCE BAR CLOSE ── */
  const aClose = document.querySelector('.announce-close');
  const aBar   = document.querySelector('.announce-bar');
  if (aClose && aBar) {
    aClose.addEventListener('click', () => {
      aBar.style.height = aBar.offsetHeight + 'px';
      aBar.style.overflow = 'hidden';
      aBar.style.transition = 'height .4s, padding .4s, opacity .4s';
      requestAnimationFrame(() => {
        aBar.style.height = '0';
        aBar.style.padding = '0';
        aBar.style.opacity = '0';
      });
      aBar.addEventListener('transitionend', () => aBar.remove(), { once: true });
    });
  }

  /* ── MOBILE NAV ── */
  const toggle = document.querySelector('.nav-toggle');
  const nav    = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      nav.classList.toggle('open');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });
    // Close on link click
    nav.querySelectorAll('.nav-link').forEach(a => {
      if (!a.nextElementSibling?.classList.contains('nav-dropdown')) {
        a.addEventListener('click', () => {
          toggle.classList.remove('open');
          nav.classList.remove('open');
          document.body.style.overflow = '';
        });
      }
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        toggle.classList.remove('open');
        nav.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── PRODUCT FILTER TABS ── */
  const tabs = document.querySelectorAll('.filter-tab, .proj-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const group = tab.closest('[data-tabs]') || tab.parentElement;
      group.querySelectorAll('.filter-tab, .proj-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      if (!filter) return;
      const cards = document.querySelectorAll('[data-category]');
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.style.transition = 'opacity .3s, transform .3s';
        if (show) {
          card.style.opacity = '1';
          card.style.transform = '';
          card.style.display = '';
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(.92)';
          setTimeout(() => { if (!show) card.style.display = 'none'; }, 300);
        }
      });
    });
  });

  /* ── ACTIVE NAV LINK ── */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    const href = (a.getAttribute('href') || '').split('/').pop();
    if (href === path || (path === 'index.html' && href === '')) {
      a.classList.add('active');
    }
  });

  /* ── ADD REVEAL CLASSES DYNAMICALLY ── */
  // Add reveal to major sections if not already present
  const autoReveal = ['.svc-card', '.prod-card', '.review-card', '.about-feature', '.stat-block'];
  autoReveal.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        if (i > 0) el.classList.add('reveal-delay-' + Math.min(i, 5));
      }
    });
  });

  /* ── HERO PARTICLES ── */
  const particles = document.querySelector('.hero-particles');
  if (particles && particles.children.length === 0) {
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      const size = Math.random() * 5 + 2;
      s.style.cssText = `
        width:${size}px; height:${size}px;
        top:${Math.random() * 80 + 10}%;
        left:${Math.random() * 80 + 10}%;
        animation-delay:${Math.random() * 4}s;
        animation-duration:${Math.random() * 4 + 5}s;
        background: ${Math.random() > .5 ? '#ff6500' : '#60a5fa'};
      `;
      particles.appendChild(s);
    }
  }

  /* ── PROGRESS BAR ANIMATION ── */
  const progBars = document.querySelectorAll('.prog-bar-fill');
  if ('IntersectionObserver' in window && progBars.length) {
    const progObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.width = e.target.dataset.width || e.target.style.width;
          progObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    progBars.forEach(el => {
      const w = el.style.width;
      el.dataset.width = w;
      el.style.width = '0';
      progObs.observe(el);
      el.style.transition = 'width 1.4s cubic-bezier(.22,.61,.36,1)';
    });
  }

  /* ── SMOOTH SCROLL ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── RE-OBSERVE AFTER DOM CHANGES ── */
  if (window.MutationObserver) {
    const mo = new MutationObserver(() => {
      document.querySelectorAll('.svc-card:not(.reveal), .prod-card:not(.reveal)').forEach((el, i) => {
        el.classList.add('reveal');
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

})();

/* ── HERO SLIDER ── */
(function(){
  const slider = document.getElementById('heroSlider');
  if (!slider) return;

  const slides    = slider.querySelectorAll('.hslide');
  const dots      = slider.querySelectorAll('.hslider-dot');
  const prevBtn   = slider.querySelector('.hslider-prev');
  const nextBtn   = slider.querySelector('.hslider-next');
  const progBar   = slider.querySelector('.hslider-progress-bar');

  let current = 0;
  let timer   = null;
  let paused  = false;
  const DELAY = 5000;

  function goTo(idx, dir) {
    const prev = current;
    current = (idx + slides.length) % slides.length;

    slides[prev].classList.remove('active');
    slides[prev].classList.add('exit');
    setTimeout(() => slides[prev].classList.remove('exit'), 800);

    slides[current].classList.add('active');

    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    // reset & restart progress bar
    if (progBar) {
      progBar.classList.remove('animating');
      progBar.style.width = '0%';
      void progBar.offsetWidth; // reflow
      if (!paused) {
        progBar.classList.add('animating');
      }
    }
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(next, DELAY);
    if (progBar) {
      progBar.classList.remove('animating');
      progBar.style.width = '0%';
      void progBar.offsetWidth;
      progBar.classList.add('animating');
    }
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startTimer(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startTimer(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startTimer(); });
  });

  // Pause on hover
  slider.addEventListener('mouseenter', () => {
    paused = true;
    clearInterval(timer);
    if (progBar) progBar.classList.remove('animating');
  });
  slider.addEventListener('mouseleave', () => {
    paused = false;
    startTimer();
  });

  // Touch swipe support
  let touchStart = 0;
  slider.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', e => {
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { diff > 0 ? next() : prev(); startTimer(); }
  });

  // Kick off
  startTimer();
})();
