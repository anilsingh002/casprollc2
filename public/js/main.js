/**
 * CASPRO LLC - Node.js Client Interactive Scripts
 * Consulting and Services Pro LLC
 */

document.addEventListener('DOMContentLoaded', () => {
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
/* Sticky Navigation Bar on Scroll (Throttled for 60fps)                      */
/* -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.querySelector('.header-nav');
  if (!header) return;

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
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
    },
    { passive: true }
  );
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
      if (navMenu.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', closeMenu);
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

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          const target = parseFloat(counter.getAttribute('data-target'));
          const suffix = counter.getAttribute('data-suffix') || '';
          const prefix = counter.getAttribute('data-prefix') || '';
          const decimals = parseInt(counter.getAttribute('data-decimals') || '0', 10);
          let count = 0;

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
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* -------------------------------------------------------------------------- */
/* Filterable Service Matrix                                                  */
/* -------------------------------------------------------------------------- */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('.service-tab-btn');
  const serviceCards = document.querySelectorAll('.service-card-item');

  if (!tabBtns.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      serviceCards.forEach((card) => {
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

  serviceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      serviceBtns.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedServiceMultiplier = parseFloat(btn.getAttribute('data-multiplier') || '1.0');
      recalculate();
    });
  });

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tierBtns.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTierMultiplier = parseFloat(btn.getAttribute('data-tier') || '1.0');
      recalculate();
    });
  });

  if (velocityBtns.length) {
    velocityBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        velocityBtns.forEach((b) => b.classList.remove('selected'));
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
    const teamSize = Math.max(
      3,
      Math.round(
        3 * selectedTierMultiplier +
          (selectedServiceMultiplier > 1.3 ? 2 : 1) +
          (selectedVelocityMultiplier > 1.1 ? 2 : 0)
      )
    );
    const estimatedSavings = Math.round(38 + selectedTierMultiplier * 6 + (months > 4 ? 6 : 2));
    const estimatedCostRange = `$${Math.round(
      15 * months * selectedTierMultiplier * selectedServiceMultiplier
    )}k - $${Math.round(28 * months * selectedTierMultiplier * selectedServiceMultiplier)}k`;
    const roiMultiplier = (2.4 + selectedTierMultiplier * 0.4 + months * 0.15).toFixed(1);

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
  const modalForm = document.getElementById('modalContactForm');

  if (!modalOverlay) return;

  const openModal = (triggerBtn) => {
    if (modalForm && triggerBtn) {
      modalForm.dataset.triggerLabel = triggerBtn.textContent.replace(/\s+/g, ' ').trim();
      const practice = triggerBtn.getAttribute('data-practice');
      const serviceSelect = modalForm.querySelector('#modalService, [name="service"]');
      if (practice && serviceSelect) {
        const normalizedPractice = practice.toLowerCase();
        const matchedOption = Array.from(serviceSelect.options).find((opt) => {
          const optText = opt.text.toLowerCase();
          return (
            opt.value === practice ||
            opt.text === practice ||
            optText.includes(normalizedPractice.split('&')[0].trim()) ||
            normalizedPractice.includes(optText.split('&')[0].trim())
          );
        });
        if (matchedOption) {
          serviceSelect.value = matchedOption.value;
        }
      }
    }

    modalOverlay.classList.add('active');
    modalOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal();
    });
  }

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal();
  });
}

/* -------------------------------------------------------------------------- */
/* Secure In-Page Form Submissions via Same-Origin Node.js API                */
/* -------------------------------------------------------------------------- */
const WEB3FORMS_SUBMIT_ENDPOINT = 'https://api.web3forms.com/submit';
const FORMSUBMIT_DIRECT_ENDPOINT = 'https://formsubmit.co/ajax/casprollc2022@gmail.com';
const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function buildSubmissionSubject(payload) {
  if (payload.formType === 'discovery') {
    return `Discovery Call Request: ${payload.name || 'Prospective Client'} (${payload.service || 'Discovery'})`;
  }
  if (payload.formType === 'newsletter') {
    return `New Newsletter Subscription: ${payload.email || ''}`;
  }
  return `New Enterprise Inquiry: ${payload.name || 'Prospective Client'} (${payload.company || 'Not provided'})`;
}

function validateClientPayload(payload) {
  const email = String(payload.email || '').trim();
  if (!EMAIL_PATTERN.test(email)) {
    const err = new Error('Please enter a valid work or corporate email address.');
    err.isValidation = true;
    throw err;
  }
  if (payload.formType === 'contact' && String(payload.message || '').trim().length < 5) {
    const err = new Error('Please describe how we can help you (at least 5 characters).');
    err.isValidation = true;
    throw err;
  }
}

async function sendViaWeb3FormsBrowser(accessKey, payload) {
  validateClientPayload(payload);

  const web3Payload = {
    access_key: accessKey,
    subject: buildSubmissionSubject(payload),
    from_name: 'CASPRO Website',
    replyto: String(payload.email || '').trim(),
    email: String(payload.email || '').trim(),
  };

  if (payload.name) web3Payload.name = payload.name;
  if (payload.phone) web3Payload.phone = payload.phone;
  if (payload.company) web3Payload.company = payload.company;
  if (payload.service) web3Payload.service = payload.service;
  if (payload.message) web3Payload.message = payload.message;
  if (payload.sourcePage) web3Payload.source_page = payload.sourcePage;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;

  let response;
  try {
    response = await fetch(WEB3FORMS_SUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(web3Payload),
      signal: controller ? controller.signal : undefined,
    });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false || data.success === 'false') {
    throw new Error(data.message || 'Unable to send message via Web3Forms.');
  }
  return data;
}

async function sendDirectFormSubmit(payload) {
  if (payload._gotcha || payload.website) {
    return { success: true };
  }

  const directPayload = {
    _subject: buildSubmissionSubject(payload),
    email: payload.email || '',
  };

  if (payload.name) directPayload.name = payload.name;
  if (payload.phone) directPayload.phone = payload.phone;
  if (payload.company) directPayload.company = payload.company;
  if (payload.service) directPayload.service = payload.service;
  if (payload.message) directPayload.message = payload.message;
  if (payload.sourcePage) directPayload.source_page = payload.sourcePage;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 15000) : null;

  let response;
  try {
    response = await fetch(FORMSUBMIT_DIRECT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(directPayload),
      signal: controller ? controller.signal : undefined,
    });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Email service timed out. Please try again or call (346) 645-3445.');
    }
    throw err;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false || data.success === 'false') {
    throw new Error(data.message || 'Unable to send message right now. Please call (346) 645-3445 directly.');
  }
  return data;
}

async function postToBackend(payload) {
  if (payload._gotcha || payload.website) {
    return { success: true };
  }

  const web3Key =
    document.querySelector('meta[name="caspro-web3forms-key"]')?.getAttribute('content')?.trim() || '';

  if (web3Key) {
    try {
      return await sendViaWeb3FormsBrowser(web3Key, payload);
    } catch (web3Err) {
      if (web3Err && web3Err.isValidation) {
        throw web3Err;
      }
      // Fall through to backend API / FormSubmit if browser call to Web3Forms was blocked
    }
  }

  let response = null;
  let data = {};
  let networkError = null;

  try {
    response = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    data = await response.json().catch(() => ({}));
  } catch (err) {
    networkError = err;
  }

  if (response && response.ok && data.success !== false && data.success !== 'false') {
    return data;
  }

  // Client validation / security / rate-limit errors should be shown directly without fallback
  if (response && [400, 403, 415, 429].includes(response.status)) {
    throw new Error(data.error || 'Please check your form details and try again.');
  }

  // If server upstream failed (e.g. 502/503/500/network), fall back directly via browser FormSubmit AJAX
  if (networkError || !response || response.status >= 500 || response.status === 404) {
    return sendDirectFormSubmit(payload);
  }

  throw new Error(data.error || 'send failed');
}

function initContactForms() {
  const contactForm = document.getElementById('contactForm');
  const modalForm = document.getElementById('modalContactForm');
  const newsletterForm = document.getElementById('newsletterForm');

  const spinnerHtml =
    '<span style="display:inline-flex; align-items:center; justify-content:center; gap:8px;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10"></path></svg>Transmitting securely...</span>';

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = spinnerHtml;

      const firstName = contactForm.querySelector('#contactFirstName, [name="firstName"]')?.value.trim() || '';
      const lastName = contactForm.querySelector('#contactLastName, [name="lastName"]')?.value.trim() || '';
      const email = contactForm.querySelector('#contactEmail, [name="email"]')?.value.trim() || '';
      const phone = contactForm.querySelector('#contactPhone, [name="phone"]')?.value.trim() || 'Not provided';
      const company = contactForm.querySelector('#contactCompany, [name="company"]')?.value.trim() || 'Not provided';
      const service = contactForm.querySelector('#contactService, [name="service"]')?.value || 'General Inquiry';
      const message = contactForm.querySelector('#contactMessage, [name="message"]')?.value.trim() || '';
      const gotcha = contactForm.querySelector('[name="website"]')?.value || '';

      const fullName = `${firstName} ${lastName}`.trim() || 'Prospective Client';

      postToBackend({
        formType: 'contact',
        name: fullName,
        email,
        phone,
        company,
        service,
        message,
        website: gotcha,
        sourcePage: window.location.pathname || '/contact',
      })
        .then(() => {
          contactForm.reset();
          showToast('Thanks! We received your inquiry and will reply within 24 hours.', 'success');
        })
        .catch((err) => {
          showToast(
            (err && err.message) ||
              'Sorry, your message could not be sent. Please call (346) 645-3445 or email us directly.',
            'error'
          );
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
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = spinnerHtml;

      const name = modalForm.querySelector('#modalName, [name="name"]')?.value.trim() || 'Prospective Client';
      const email = modalForm.querySelector('#modalEmail, [name="email"]')?.value.trim() || '';
      const service = modalForm.querySelector('#modalService, [name="service"]')?.value || 'Discovery Consultation';
      const message = modalForm.querySelector('#modalMessage, [name="message"]')?.value.trim() || '';
      const gotcha = modalForm.querySelector('[name="website"]')?.value || '';

      const roiEstTime = document.getElementById('estTimeVal')?.innerText;
      const roiEstCost = document.getElementById('estCostVal')?.innerText;
      const triggerLabel = modalForm.dataset.triggerLabel || '';
      const extraDetails = [
        triggerLabel ? `Button: ${triggerLabel}` : '',
        roiEstTime && roiEstCost ? `ROI Estimate: ${roiEstTime}, ${roiEstCost}` : '',
      ]
        .filter(Boolean)
        .join(' | ');
      const fullMessage = extraDetails ? `${message ? `${message}\n\n` : ''}[${extraDetails}]` : message;

      postToBackend({
        formType: 'discovery',
        name,
        email,
        service,
        message: fullMessage,
        website: gotcha,
        sourcePage: window.location.pathname || '/',
      })
        .then(() => {
          modalForm.reset();
          const modal = document.getElementById('discoveryModal');
          if (modal) {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
          }
          showToast('Thanks! We received your inquiry and will reply within 24 hours.', 'success');
        })
        .catch((err) => {
          showToast(
            (err && err.message) ||
              'Sorry, your message could not be sent. Please call (346) 645-3445 or email us directly.',
            'error'
          );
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

      postToBackend({ formType: 'newsletter', email: emailVal })
        .then(() => {
          newsletterForm.reset();
          showToast('Subscribed to CASPRO Enterprise Tech Insights.', 'success');
        })
        .catch((err) => {
          showToast(
            (err && err.message) ||
              'Sorry, your subscription could not be sent. Please call (346) 645-3445 or email us directly.',
            'error'
          );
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
/* FAQ Accordions                                                             */
/* -------------------------------------------------------------------------- */
function initFaqAccordions() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-question');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      faqItems.forEach((other) => other.classList.remove('active'));
      if (!isOpen) item.classList.add('active');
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

  let iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F3991E" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>`;
  if (type === 'success') {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
  } else if (type === 'error') {
    iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
  }

  toast.innerHTML = iconSvg;
  const textSpan = document.createElement('span');
  textSpan.textContent = message;
  toast.appendChild(textSpan);
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'all 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 400);
  }, 4200);
}

/* -------------------------------------------------------------------------- */
/* Mailto Links Interceptor (In-Page Contact Without Opening External Apps)   */
/* -------------------------------------------------------------------------- */
function initMailtoInterceptors() {
  const mailtoLinks = document.querySelectorAll('a[href^="mailto:"]');
  mailtoLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const email = link.getAttribute('href').replace(/^mailto:/i, '').split('?')[0];

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
      }

      const pageContactForm = document.getElementById('contactForm');
      const discoveryModal = document.getElementById('discoveryModal');

      if (pageContactForm && window.location.pathname.includes('contact')) {
        pageContactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const firstInput = pageContactForm.querySelector('input:not(.honeypot-field), textarea');
        if (firstInput) firstInput.focus();
        showToast(`Email ${email} copied! Send your message directly using the form below.`, 'info');
      } else if (discoveryModal) {
        discoveryModal.classList.add('active');
        discoveryModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        const modalFirstInput = discoveryModal.querySelector('input:not(.honeypot-field), textarea');
        if (modalFirstInput) modalFirstInput.focus();
        showToast(`Email ${email} copied! Send your message directly using the form below.`, 'info');
      } else {
        showToast(`Email ${email} copied to clipboard!`, 'info');
      }
    });
  });
}
