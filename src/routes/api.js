const express = require('express');
const { sanitizeText, isValidEmail, createRateLimiter } = require('../utils/security');
const { company, BASE_URL } = require('../data/siteData');

const router = express.Router();

const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
});

// Lightweight health check for uptime monitors & load balancers
router.get('/health', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({
    status: 'ok',
    service: 'caspro-node-web',
    timestamp: new Date().toISOString(),
  });
});

// Secure contact, discovery & newsletter submission endpoint
router.post('/contact', contactRateLimiter, async (req, res) => {
  res.set('Cache-Control', 'no-store');

  try {
    const body = req.body || {};

    // Honeypot trap for automated spam bots
    if (body._gotcha || body.website) {
      return res.json({ success: true, message: 'Received.' });
    }

    const formType = sanitizeText(body.formType || 'contact', 30).toLowerCase();
    const email = sanitizeText(body.email || '', 254);

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid work or corporate email address.',
      });
    }

    const name = sanitizeText(body.name || 'Prospective Client', 120);
    const phone = sanitizeText(body.phone || 'Not provided', 40);
    const companyName = sanitizeText(body.company || 'Not provided', 120);
    const service = sanitizeText(body.service || 'General Inquiry', 120);
    const message = sanitizeText(body.message || '', 2500, true);

    if (formType !== 'newsletter' && !name) {
      return res.status(400).json({
        success: false,
        error: 'Please provide your name.',
      });
    }

    if (formType === 'contact' && message.length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Please describe how we can help you (at least 5 characters).',
      });
    }

    let payload;
    if (formType === 'discovery') {
      payload = {
        _subject: `Discovery Call Request: ${name} (${service})`,
        name,
        email,
        area_of_interest: service,
        project_summary: message || 'Not provided',
        target_sla: company.sla,
      };
    } else if (formType === 'newsletter') {
      payload = {
        _subject: `New Newsletter Subscription: ${email}`,
        email,
        subscription: 'Enterprise Tech Insights',
      };
    } else {
      payload = {
        _subject: `New Enterprise Inquiry: ${name} (${companyName})`,
        name,
        email,
        phone,
        company: companyName,
        service,
        how_we_can_help: message,
        target_sla: company.sla,
      };
    }

    const targetEndpoint =
      process.env.FORMSUBMIT_ENDPOINT || `https://formsubmit.co/ajax/${company.email}`;

    const upstream = await fetch(targetEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: BASE_URL,
        Referer: `${BASE_URL}/contact`,
      },
      body: JSON.stringify(payload),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || data.success === false || data.success === 'false') {
      return res.status(502).json({
        success: false,
        error: 'Message delivery failed upstream. Please call (346) 645-3445 or email us directly.',
      });
    }

    return res.json({
      success: true,
      message: 'Thanks! We received your inquiry and will reply within 24 hours.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'Unable to send message right now. Please call (346) 645-3445 directly.',
    });
  }
});

module.exports = router;
