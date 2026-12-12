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
});

/* -------------------------------------------------------------------------- */
/* Theme Management (Dark / Light)                                            */
/* -------------------------------------------------------------------------- */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('caspro-theme') || (prefersDark ? 'dark' : 'dark');

  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const nextTheme = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('caspro-theme', nextTheme);
      updateThemeIcon(nextTheme);
      showToast(`Switched to ${nextTheme.toUpperCase()} mode`, 'info');
    });
  }
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeIcon');
  if (icon) {
    if (theme === 'light') {
      icon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
    } else {
      icon.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Sticky Navigation Bar on Scroll                                            */
/* -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.querySelector('.header-nav');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Mobile Drawer Navigation                                                   */
/* -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      toggleBtn.innerHTML = isOpen ? '&times;' : '&#9776;';
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        if (toggleBtn) toggleBtn.innerHTML = '&#9776;';
      });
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
  const durationSlider = document.getElementById('calcDurationSlider');
  const durationDisplay = document.getElementById('calcDurationVal');

  const estTimeVal = document.getElementById('estTimeVal');
  const estTeamVal = document.getElementById('estTeamVal');
  const estSavingsVal = document.getElementById('estSavingsVal');
  const estCostVal = document.getElementById('estCostVal');

  if (!durationSlider) return;

  let selectedServiceMultiplier = 1.2;
  let selectedTierMultiplier = 1.0;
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

  durationSlider.addEventListener('input', (e) => {
    months = parseInt(e.target.value, 10);
    if (durationDisplay) durationDisplay.innerText = `${months} Months`;
    recalculate();
  });

  function recalculate() {
    const baseWeeks = Math.max(4, Math.round(months * 4.2 * selectedTierMultiplier));
    const teamSize = Math.max(3, Math.round(3 * selectedTierMultiplier + (selectedServiceMultiplier > 1.3 ? 2 : 1)));
    const estimatedSavings = Math.round(35 + (selectedTierMultiplier * 8) + (months > 4 ? 6 : 2));
    const estimatedCostRange = `$${Math.round(15 * months * selectedTierMultiplier * selectedServiceMultiplier)}k - $${Math.round(28 * months * selectedTierMultiplier * selectedServiceMultiplier)}k`;

    if (estTimeVal) estTimeVal.innerText = `${baseWeeks} Weeks (${months} mo)`;
    if (estTeamVal) estTeamVal.innerText = `${teamSize} Senior Engineers`;
    if (estSavingsVal) estSavingsVal.innerText = `~${estimatedSavings}% vs In-House`;
    if (estCostVal) estCostVal.innerText = estimatedCostRange;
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
  const modalForm = document.getElementById('modalContactForm');

  if (!modalOverlay) return;

  function closeModal() {
    modalOverlay.classList.remove('active');
    modalOverlay.setAttribute('aria-hidden', 'true');
  }

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (modalForm) {
        modalForm.dataset.triggerLabel = btn.textContent.trim();
        const practice = btn.getAttribute('data-practice');
        const practiceSelect = modalForm.querySelector('select[name="practice"]');
        if (practice && practiceSelect) {
          const matchedOption = Array.from(practiceSelect.options).find(
            opt => opt.value === practice || opt.text === practice
          );
          if (matchedOption) {
            practiceSelect.value = matchedOption.value;
          }
        }
      }
      modalOverlay.classList.add('active');
      modalOverlay.setAttribute('aria-hidden', 'false');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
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
    attachEmailSubmission(contactForm, {
      formType: 'contact',
      loadingText: 'Sending inquiry...',
      successMessage: 'Inquiry sent! Our Solutions Architect will reach out in <2 hours.',
    });
  }

  if (modalForm) {
    attachEmailSubmission(modalForm, {
      formType: 'discovery',
      loadingText: 'Scheduling...',
      successMessage: 'Discovery Session request sent! Our team will confirm via email shortly.',
      onSuccess: () => {
        const modal = document.getElementById('discoveryModal');
        if (modal) {
          modal.classList.remove('active');
          modal.setAttribute('aria-hidden', 'true');
        }
      },
    });
  }

  if (newsletterForm) {
    attachEmailSubmission(newsletterForm, {
      formType: 'newsletter',
      loadingText: 'Joining...',
      successMessage: 'Subscribed to CASPRO Enterprise Tech Insights.',
    });
  }
}

const STATIC_EMAIL_FALLBACK_ENDPOINT = 'https://formsubmit.co/ajax/casprollc2022@gmail.com';

/**
 * Checks whether an /api/send-email failure means the backend is absent or unconfigured,
 * in which case static-hosting fallback delivery should be attempted.
 */
function shouldFallbackToStaticEmail(response, result) {
  if (!response) return true;
  if ([404, 405, 501].includes(response.status)) return true;
  if (response.status === 500 && result && result.code === 'SMTP_NOT_CONFIGURED') return true;
  return false;
}

/**
 * Builds a clean FormSubmit AJAX payload for static hosting fallback.
 */
function buildStaticFallbackPayload(payload) {
  const formType = payload.formType || 'discovery';
  const fullName =
    formType === 'contact'
      ? `${payload.firstName || ''} ${payload.lastName || ''}`.trim()
      : payload.fullName || '';

  const subject =
    formType === 'newsletter'
      ? `[CASPRO Newsletter] ${payload.email || ''}`
      : formType === 'contact'
        ? `[CASPRO RFP / Contact] ${fullName}${payload.company ? ` (${payload.company})` : ''}`
        : `[CASPRO Discovery Request] ${fullName}`;

  const body = {
    _subject: subject,
    _template: 'table',
    _captcha: 'false',
    _replyto: payload.email || '',
    _honey: '',
    'Submission Type': formType,
    email: payload.email || '',
  };

  if (fullName) body['Full Name'] = fullName;
  if (payload.phone) body['Phone'] = payload.phone;
  if (payload.company) body['Company'] = payload.company;
  if (payload.practice) body['Primary Practice'] = payload.practice;
  if (payload.budget) body['Budget Range'] = payload.budget;
  if (payload.message) body['Message'] = payload.message;
  if (payload.triggerLabel) body['CTA Trigger'] = payload.triggerLabel;
  if (payload.sourcePage) body['Source Page'] = payload.sourcePage;

  return body;
}

/**
 * Sends form data via FormSubmit's JSON AJAX endpoint without opening any email client.
 */
async function sendViaStaticFallback(payload) {
  if (payload._gotcha) {
    return { ok: true };
  }

  const response = await fetch(STATIC_EMAIL_FALLBACK_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(buildStaticFallbackPayload(payload)),
  });

  const result = await response.json().catch(() => ({}));
  const isSuccess = response.ok && (result.success === true || result.success === 'true');
  if (!isSuccess) {
    throw new Error(result.message || 'Unable to send email right now. Please try again.');
  }
  return result;
}

/**
 * Wires a form element to submit JSON directly to /api/send-email, with automatic
 * background fallback for static hosting (never opening an external email client).
 */
function attachEmailSubmission(form, { formType, loadingText, successMessage, onSuccess }) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (window.location.protocol === 'file:') {
      showToast(
        'Cannot send email directly from a file:// URL. Run "npm start" and open http://localhost:3000.',
        'error'
      );
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerText : '';

    if (submitBtn) {
      submitBtn.innerText = loadingText;
      submitBtn.disabled = true;
    }

    const rawEntries = Object.fromEntries(new FormData(form).entries());
    const payload = {};
    for (const [key, value] of Object.entries(rawEntries)) {
      payload[key] = typeof value === 'string' ? value.trim() : value;
    }
    payload.formType = formType;
    payload.sourcePage = window.location.pathname || '/';
    if (form.dataset.triggerLabel) {
      payload.triggerLabel = form.dataset.triggerLabel;
    }

    try {
      let response = null;
      let result = {};
      let networkError = null;

      try {
        response = await fetch('/api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });
        result = await response.json().catch(() => ({}));
      } catch (fetchErr) {
        networkError = fetchErr;
      }

      if (!response || !response.ok || !result.ok) {
        if (networkError || shouldFallbackToStaticEmail(response, result)) {
          await sendViaStaticFallback(payload);
        } else {
          throw new Error(result.error || 'Unable to send your request right now. Please try again.');
        }
      }

      form.reset();
      if (typeof onSuccess === 'function') {
        onSuccess();
      }
      showToast(successMessage, 'success');
    } catch (err) {
      const message =
        err && err.message
          ? err.message
          : 'Unable to send your request right now. Please try again.';
      showToast(message, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* FAQ Accordions                                                             */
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
  toast.className = 'toast';

  let iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>`;
  if (type === 'success') {
    toast.style.borderColor = '#10b981';
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
  } else if (type === 'error') {
    toast.style.borderColor = '#ef4444';
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
  }

  toast.innerHTML = iconSvg;
  const textSpan = document.createElement('span');
  textSpan.textContent = message;
  toast.appendChild(textSpan);
  container.appendChild(toast);

  const durationMs = type === 'error' ? 7000 : 4500;
  setTimeout(() => {
    toast.style.transition = 'all 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 400);
  }, durationMs);
}
