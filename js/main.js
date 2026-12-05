/**
 * CASPRO LLC - Interactive Enterprise Scripts
 * Consulting and Services Pro LLC
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initStickyHeader();
  initMobileNav();
  initAnimatedCounters();
  initServiceTabs();
  initProjectEstimator();
  initModalHandling();
  initContactForms();
  initFaqAccordions();
  initMailtoInterceptors();
});

/* -------------------------------------------------------------------------- */
/* Theme Management (Dark Mode Enforced)                                      */
/* -------------------------------------------------------------------------- */
function initThemeToggle() {
  document.documentElement.setAttribute('data-theme', 'dark');
}

/* -------------------------------------------------------------------------- */
/* Sticky Navigation Bar on Scroll (Throttled for 60fps)                       */
/* -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.querySelector('.header-nav');
  if (!header) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 30) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* -------------------------------------------------------------------------- */
/* Mobile Drawer Navigation                                                   */
/* -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const headerNav = document.querySelector('.header-nav');

  if (toggleBtn && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('open');
      toggleBtn.innerHTML = '&#9776;';
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    };

    const openMenu = () => {
      navMenu.classList.add('open');
      toggleBtn.innerHTML = '&times;';
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-open');
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && headerNav && !headerNav.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Animated Metrics Counter                                                   */
/* -------------------------------------------------------------------------- */
function initAnimatedCounters() {
  const counters = document.querySelectorAll('.counter-val');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseFloat(counter.getAttribute('data-target'));
        const suffix = counter.getAttribute('data-suffix') || '';
        const prefix = counter.getAttribute('data-prefix') || '';
        const decimals = parseInt(counter.getAttribute('data-decimals') || '0', 10);
        let count = 0;
        const speed = 2000 / target;

        const updateCount = () => {
          const increment = target / (2000 / 30);
          count += increment;
          if (count < target) {
            counter.innerText = prefix + count.toFixed(decimals) + suffix;
            requestAnimationFrame(updateCount);
          } else {
            counter.innerText = prefix + target.toFixed(decimals) + suffix;
          }
        };

        updateCount();
        obs.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

/* -------------------------------------------------------------------------- */
/* Filterable Service Matrix                                                  */
/* -------------------------------------------------------------------------- */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('.service-tab-btn');
  const serviceCards = document.querySelectorAll('.service-card-item');

  if (!tabBtns.length) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      serviceCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Interactive Project Estimator & ROI Calculator                             */
/* -------------------------------------------------------------------------- */
function initProjectEstimator() {
  const serviceBtns = document.querySelectorAll('.calc-service-btn');
  const tierBtns = document.querySelectorAll('.calc-tier-btn');
  const velocityBtns = document.querySelectorAll('.calc-velocity-btn');
  const durationSlider = document.getElementById('calcDurationSlider');
  const durationDisplay = document.getElementById('calcDurationVal');

  const estTimeVal = document.getElementById('estTimeVal');
  const estTeamVal = document.getElementById('estTeamVal');
  const estSavingsVal = document.getElementById('estSavingsVal');
  const estCostVal = document.getElementById('estCostVal');
  const estRoiVal = document.getElementById('estRoiVal');

  if (!durationSlider) return;

  let selectedServiceMultiplier = 1.2;
  let selectedTierMultiplier = 1.0;
  let selectedVelocityMultiplier = 1.0;
  let months = 3;

  serviceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      serviceBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedServiceMultiplier = parseFloat(btn.getAttribute('data-multiplier') || '1.0');
      recalculate();
    });
  });

  tierBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tierBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTierMultiplier = parseFloat(btn.getAttribute('data-tier') || '1.0');
      recalculate();
    });
  });

  if (velocityBtns.length) {
    velocityBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        velocityBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedVelocityMultiplier = parseFloat(btn.getAttribute('data-velocity') || '1.0');
        recalculate();
      });
    });
  }

  durationSlider.addEventListener('input', (e) => {
    months = parseInt(e.target.value, 10);
    if (durationDisplay) durationDisplay.innerText = `${months} Month${months > 1 ? 's' : ''}`;
    recalculate();
  });

  function recalculate() {
    const rawWeeks = Math.round((months * 4.2 * selectedTierMultiplier) / selectedVelocityMultiplier);
    const baseWeeks = Math.max(3, rawWeeks);
    const teamSize = Math.max(3, Math.round(3 * selectedTierMultiplier + (selectedServiceMultiplier > 1.3 ? 2 : 1) + (selectedVelocityMultiplier > 1.1 ? 2 : 0)));
    const estimatedSavings = Math.round(38 + (selectedTierMultiplier * 6) + (months > 4 ? 6 : 2));
    const estimatedCostRange = `$${Math.round(15 * months * selectedTierMultiplier * selectedServiceMultiplier)}k - $${Math.round(28 * months * selectedTierMultiplier * selectedServiceMultiplier)}k`;
    const roiMultiplier = (2.4 + (selectedTierMultiplier * 0.4) + (months * 0.15)).toFixed(1);

    if (estTimeVal) estTimeVal.innerText = `${baseWeeks} Weeks (${months} mo)`;
    if (estTeamVal) estTeamVal.innerText = `${teamSize} Senior Engineers`;
    if (estSavingsVal) estSavingsVal.innerText = `~${estimatedSavings}% vs In-House`;
    if (estCostVal) estCostVal.innerText = estimatedCostRange;
    if (estRoiVal) estRoiVal.innerText = `${roiMultiplier}x Estimated ROI`;
  }

  recalculate();
}

/* -------------------------------------------------------------------------- */
/* Modals & Lead Capture                                                      */
/* -------------------------------------------------------------------------- */
function initModalHandling() {
  const modalOverlay = document.getElementById('discoveryModal');
  const openBtns = document.querySelectorAll('.open-discovery-modal');
  const closeBtn = document.getElementById('closeDiscoveryModal');

  if (!modalOverlay) return;

  const openModal = () => {
    modalOverlay.classList.add('active');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal();
    });
  }

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Contact & Newsletter Forms Submission                                      */
/* -------------------------------------------------------------------------- */
function initContactForms() {
  const contactForm = document.getElementById('contactForm');
  const modalForm = document.getElementById('modalContactForm');
  const newsletterForm = document.getElementById('newsletterForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span style="display:inline-flex; align-items:center; justify-content:center; gap:8px;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10"></path></svg>Transmitting securely...</span>';

      // Extract values
      const firstName = contactForm.querySelector('[name="firstName"], #contactFirstName, input[type="text"]')?.value || '';
      const lastName = contactForm.querySelector('[name="lastName"], #contactLastName')?.value || '';
      const email = contactForm.querySelector('[name="email"], #contactEmail, input[type="email"]')?.value || '';
      const phone = contactForm.querySelector('[name="phone"], #contactPhone, input[type="tel"]')?.value || 'Not provided';
      const company = contactForm.querySelector('[name="company"], #contactCompany')?.value || 'Not provided';
      const service = contactForm.querySelector('[name="service"], #contactService, select')?.value || 'General Inquiry';
      const message = contactForm.querySelector('[name="message"], #contactMessage, textarea')?.value || '';

      const fullName = (firstName + ' ' + lastName).trim() || 'Prospective Client';

      // Background submission directly without opening external mail client
      fetch('https://formsubmit.co/ajax/casprollc2022@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `New Enterprise Inquiry: ${fullName} (${company})`,
          name: fullName,
          email: email,
          phone: phone,
          company: company,
          service: service,
          how_we_can_help: message,
          target_sla: 'less than 24 hours'
        })
      })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || data.success === false || data.success === 'false') throw new Error('send failed');
        contactForm.reset();
        showToast('Thanks! We received your inquiry and will reply within 24 hours.', 'success');
      })
      .catch(() => {
        showToast('Sorry, your message could not be sent. Please call (346) 645-3445 or email us directly.', 'error');
      })
      .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      });
    });
  }

  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = modalForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span style="display:inline-flex; align-items:center; justify-content:center; gap:8px;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10"></path></svg>Transmitting securely...</span>';

      const name = modalForm.querySelector('[name="name"], #modalName, input[type="text"]')?.value || 'Prospective Client';
      const email = modalForm.querySelector('[name="email"], #modalEmail, input[type="email"]')?.value || '';
      const service = modalForm.querySelector('[name="service"], #modalService, select')?.value || 'Discovery Consultation';
      const message = modalForm.querySelector('[name="message"], #modalMessage, textarea')?.value || '';

      // Direct background transmission without opening mail clients
      fetch('https://formsubmit.co/ajax/casprollc2022@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `Discovery Call Request: ${name} (${service})`,
          name: name,
          email: email,
          area_of_interest: service,
          project_summary: message,
          target_sla: 'less than 24 hours'
        })
      })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || data.success === false || data.success === 'false') throw new Error('send failed');
        modalForm.reset();
        const modal = document.getElementById('discoveryModal');
        if (modal) {
          modal.classList.remove('active');
          modal.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        }
        showToast('Thanks! We received your inquiry and will reply within 24 hours.', 'success');
      })
      .catch(() => {
        showToast('Sorry, your message could not be sent. Please call (346) 645-3445 or email us directly.', 'error');
      })
      .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      });
    });
  }

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = newsletterForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) submitBtn.disabled = true;

      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const emailVal = emailInput ? emailInput.value : '';
      if (!emailVal) {
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      fetch('https://formsubmit.co/ajax/casprollc2022@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `New Newsletter Subscription: ${emailVal}`,
          email: emailVal,
          subscription: 'Enterprise Tech Insights'
        })
      })
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || data.success === false || data.success === 'false') throw new Error('send failed');
        newsletterForm.reset();
        showToast('Subscribed to CASPRO Enterprise Tech Insights.', 'success');
      })
      .catch(() => {
        showToast('Sorry, your subscription could not be sent. Please call (346) 645-3445 or email us directly.', 'error');
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
      });
    });
  }
}

/* -------------------------------------------------------------------------- */
function initFaqAccordions() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-question');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      faqItems.forEach(other => other.classList.remove('active'));
      if (!isOpen) {
        item.classList.add('active');
      }
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Toast System                                                               */
/* -------------------------------------------------------------------------- */
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast${type === 'error' ? ' toast-error' : ''}`;

  let iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>`;
  if (type === 'success') {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
  } else if (type === 'error') {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
  }

  toast.innerHTML = `${iconSvg} <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'all 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/* -------------------------------------------------------------------------- */
/* Mailto Links Interceptor (In-Page Contact Without Opening External Apps)   */
/* -------------------------------------------------------------------------- */
function initMailtoInterceptors() {
  const mailtoLinks = document.querySelectorAll('a[href^="mailto:"]');
  mailtoLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'casprollc2022@gmail.com';

      // Copy email to clipboard with fallback
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
      } else {
        const temp = document.createElement('textarea');
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(temp);
      }

      // Check if on contact page with visible #contactForm
      const pageContactForm = document.getElementById('contactForm');
      const discoveryModal = document.getElementById('discoveryModal');

      if (pageContactForm && window.location.pathname.includes('contact')) {
        pageContactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const firstInput = pageContactForm.querySelector('input, textarea');
        if (firstInput) firstInput.focus();
        showToast('Email casprollc2022@gmail.com copied! Send your message directly using the form below.', 'info');
      } else if (discoveryModal) {
        discoveryModal.classList.add('active');
        discoveryModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        const modalFirstInput = discoveryModal.querySelector('input, textarea');
        if (modalFirstInput) modalFirstInput.focus();
        showToast('Email casprollc2022@gmail.com copied! Send your message directly using the form below.', 'info');
      } else {
        showToast('Email casprollc2022@gmail.com copied to clipboard!', 'info');
      }
    });
  });
}
