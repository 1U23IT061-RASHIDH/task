/**
 * AURÉLIA — Haute Gastronomie
 * Interactive Frontend Logic (Vanilla JavaScript ES6+)
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initHeaderNavigation();
  initScrollReveal();
  initMenuFilter();
  initGalleryLightbox();
  initReservationForm();
  initTestimonialSlider();
  setFooterYear();
});

/* ==================== 1. PRELOADER ==================== */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-loaded');
    return;
  }

  let dismissed = false;
  const dismissPreloader = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('is-hidden');
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-loaded');
  };

  window.addEventListener('load', () => {
    window.setTimeout(dismissPreloader, 550);
  });

  // Safety fallback in case external fonts/assets take longer
  window.setTimeout(dismissPreloader, 2200);
}

/* ==================== 2. HEADER & MOBILE DRAWER ==================== */
function initHeaderNavigation() {
  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const backdrop = document.querySelector('[data-close-drawer]');

  // Navbar scrolled state
  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 36);
  };
  updateHeaderOnScroll();
  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });

  // Active nav link via IntersectionObserver
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', matches);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Mobile Drawer Controls
  const openDrawer = () => {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    navToggle.classList.add('is-active');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
  };

  const closeDrawer = () => {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    navToggle.classList.remove('is-active');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  };

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer?.classList.contains('is-open');
      isOpen ? closeDrawer() : openDrawer();
    });
  }

  drawerClose?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  mobileLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer?.classList.contains('is-open')) {
      closeDrawer();
      navToggle?.focus();
    }
  });
}

/* ==================== 3. SCROLL REVEAL (INTERSECTION OBSERVER) ==================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ==================== 4. MENU CATEGORY FILTERING ==================== */
function initMenuFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');
  if (!filterButtons.length || !menuCards.length) return;

  let filterTimer = null;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedCategory = button.dataset.filter;
      if (!selectedCategory || button.classList.contains('active')) return;

      // Update active tab state
      filterButtons.forEach((btn) => {
        const isCurrent = btn === button;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });

      window.clearTimeout(filterTimer);

      // Animate all visible cards out softly before toggling visibility
      menuCards.forEach((card) => {
        card.classList.add('is-filtering-out');
      });

      filterTimer = window.setTimeout(() => {
        menuCards.forEach((card) => {
          const cardCategory = card.dataset.category;
          const shouldShow =
            selectedCategory === 'all' || cardCategory === selectedCategory;

          if (shouldShow) {
            card.classList.remove('is-hidden');
            // Ensure revealed cards remain visible when switching categories
            card.classList.add('is-visible');
            requestAnimationFrame(() => {
              card.classList.remove('is-filtering-out');
            });
          } else {
            card.classList.add('is-hidden');
          }
        });
      }, 220);
    });
  });
}

/* ==================== 5. GALLERY LIGHTBOX ==================== */
function initGalleryLightbox() {
  const lightbox = document.getElementById('lightbox');
  const triggers = Array.from(document.querySelectorAll('.gallery-trigger'));
  if (!lightbox || !triggers.length) return;

  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const backdrop = lightbox.querySelector('[data-lightbox-close]');

  let currentIndex = 0;
  let lastTrigger = null;

  const renderSlide = (index) => {
    const safeIndex = (index + triggers.length) % triggers.length;
    currentIndex = safeIndex;
    const trigger = triggers[safeIndex];
    const src = trigger.dataset.lightboxSrc || '';
    const title = trigger.dataset.lightboxTitle || '';
    const caption = trigger.dataset.lightboxCaption || '';

    if (lightboxImg) {
      lightboxImg.src = src;
      lightboxImg.alt = title;
    }
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${safeIndex + 1} / ${triggers.length}`;
    }
  };

  const openLightbox = (index, triggerEl) => {
    lastTrigger = triggerEl;
    renderSlide(index);
    lightbox.hidden = false;
    requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
    });
    document.body.classList.add('no-scroll');
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    window.setTimeout(() => {
      if (!lightbox.classList.contains('is-open')) {
        lightbox.hidden = true;
      }
    }, 280);
    lastTrigger?.focus();
  };

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => openLightbox(index, trigger));
  });

  closeBtn?.addEventListener('click', closeLightbox);
  backdrop?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(currentIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

/* ==================== 6. RESERVATION FORM & VALIDATION ==================== */
function initReservationForm() {
  const form = document.getElementById('reservationForm');
  const successBox = document.getElementById('reservationSuccess');
  const resetBtn = document.getElementById('resetReservation');
  const confirmName = document.getElementById('confirmName');
  const confirmDetails = document.getElementById('confirmDetails');

  if (!form || !successBox) return;

  const fields = {
    guestName: document.getElementById('guestName'),
    guestPhone: document.getElementById('guestPhone'),
    resDate: document.getElementById('resDate'),
    resTime: document.getElementById('resTime'),
    guestCount: document.getElementById('guestCount'),
    resSeating: document.getElementById('resSeating')
  };

  // Prevent selecting past dates
  const todayISO = getLocalTodayISO();
  if (fields.resDate) {
    fields.resDate.min = todayISO;
  }

  const setError = (input, message) => {
    if (!input) return false;
    const errorEl = document.getElementById(`${input.id}Error`);
    if (message) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
      return false;
    }
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
    return true;
  };

  const validateField = (key) => {
    const input = fields[key];
    if (!input) return true;
    const val = input.value.trim();

    switch (key) {
      case 'guestName': {
        if (!val) return setError(input, 'Please enter your full name.');
        if (val.length < 2) return setError(input, 'Name must be at least 2 characters.');
        return setError(input, '');
      }
      case 'guestPhone': {
        if (!val) return setError(input, 'Please enter a contact phone number.');
        const digitsOnly = val.replace(/\D/g, '');
        if (digitsOnly.length < 7 || digitsOnly.length > 15) {
          return setError(input, 'Please enter a valid phone number (7–15 digits).');
        }
        return setError(input, '');
      }
      case 'resDate': {
        if (!val) return setError(input, 'Please choose a preferred date.');
        if (val < todayISO) {
          return setError(input, 'Please choose today or a future evening.');
        }
        return setError(input, '');
      }
      case 'resTime': {
        if (!val) return setError(input, 'Please select a seating time.');
        return setError(input, '');
      }
      case 'guestCount': {
        if (!val) return setError(input, 'Please select party size.');
        return setError(input, '');
      }
      default:
        return true;
    }
  };

  ['guestName', 'guestPhone', 'resDate', 'resTime', 'guestCount'].forEach((key) => {
    const el = fields[key];
    if (!el) return;
    el.addEventListener('blur', () => validateField(key));
    el.addEventListener('input', () => {
      if (el.classList.contains('is-invalid')) validateField(key);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const requiredKeys = ['guestName', 'guestPhone', 'resDate', 'resTime', 'guestCount'];
    const validations = requiredKeys.map((key) => validateField(key));
    const isValid = validations.every(Boolean);

    if (!isValid) {
      const firstInvalid = requiredKeys.find((key) =>
        fields[key]?.classList.contains('is-invalid')
      );
      if (firstInvalid) fields[firstInvalid].focus();
      return;
    }

    const name = fields.guestName.value.trim();
    const dateFormatted = formatReadableDate(fields.resDate.value);
    const time = fields.resTime.value;
    const guests = fields.guestCount.value;
    const seating = fields.resSeating?.value || 'Main Dining Salon';
    const guestLabel = Number(guests) === 1 ? '1 Guest' : `${guests} Guests`;

    if (confirmName) confirmName.textContent = name;
    if (confirmDetails) {
      confirmDetails.textContent =
        `Preview prepared for ${guestLabel} in the ${seating} on ${dateFormatted} at ${time}.`;
    }

    form.hidden = true;
    successBox.hidden = false;
  });

  resetBtn?.addEventListener('click', () => {
    successBox.hidden = true;
    form.hidden = false;
    fields.guestName?.focus();
  });
}

function getLocalTodayISO() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().split('T')[0];
}

function formatReadableDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

/* ==================== 7. TESTIMONIALS SLIDER ==================== */
function initTestimonialSlider() {
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  const sliderRoot = document.querySelector('.testimonial-slider');

  if (!track || !dotsContainer) return;

  const slides = Array.from(track.children);
  if (!slides.length) return;

  let currentSlide = 0;
  let autoSlideId = null;
  let touchStartX = 0;

  // Create dot indicators
  const dots = slides.map((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `slider-dot${idx === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `View testimonial ${idx + 1}`);
    dot.addEventListener('click', () => goToSlide(idx));
    dotsContainer.appendChild(dot);
    return dot;
  });

  const goToSlide = (index) => {
    currentSlide = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });
  };

  const startAutoPlay = () => {
    stopAutoPlay();
    autoSlideId = window.setInterval(() => goToSlide(currentSlide + 1), 6500);
  };

  const stopAutoPlay = () => {
    if (autoSlideId !== null) {
      window.clearInterval(autoSlideId);
      autoSlideId = null;
    }
  };

  prevBtn?.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
    startAutoPlay();
  });

  nextBtn?.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
    startAutoPlay();
  });

  sliderRoot?.addEventListener('mouseenter', stopAutoPlay);
  sliderRoot?.addEventListener('mouseleave', startAutoPlay);
  sliderRoot?.addEventListener('focusin', stopAutoPlay);
  sliderRoot?.addEventListener('focusout', startAutoPlay);

  // Touch swipe support for mobile/tablet
  track.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );

  track.addEventListener(
    'touchend',
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        goToSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
        startAutoPlay();
      }
    },
    { passive: true }
  );

  startAutoPlay();
}

/* ==================== 8. FOOTER YEAR ==================== */
function setFooterYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
