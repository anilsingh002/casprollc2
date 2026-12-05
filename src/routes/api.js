const express = require('express');
const { sanitizeText, isValidEmail, createRateLimiter } = require('../utils/security');
const { company, BASE_URL } = require('../data/siteData');

const router = express.Router();

const ALLOWED_ORIGINS = new Set([
  'https://www.casprollc.com',
  'https://casprollc.com',
]);

const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
});

function isAllowedOrigin(origin) {
  if (!origin) return true; // Same-origin or direct tool call without Origin header
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+-anil-68d8\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

// Always prevent search engines from indexing API responses
router.use((req, res, next) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.set('Cache-Control', 'no-store');
  next();
});

// Lightweight health check for uptime monitors & load balancers
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'caspro-node-web',
    timestamp: new Date().toISOString(),
  });
});

// Secure contact, discovery & newsletter submission endpoint
router.post('/contact', contactRateLimiter, async (req, res) => {
  try {
    // Enforce JSON content type and strict Origin / Sec-Fetch-Site CSRF defense
    if (!req.is('application/json')) {
      return res.status(415).json({
        success: false,
        error: 'Unsupported content type.',
      });
    }

    const origin = req.get('origin');
    const secFetchSite = req.get('sec-fetch-site');
    if ((origin && !isAllowedOrigin(origin)) || secFetchSite === 'cross-site') {
      return res.status(403).json({
        success: false,
        error: 'Cross-origin submission denied.',
      });
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ success: false, error: 'Invalid request payload.' });
    }

    // Reject non-string primitive abuse (prototype/nested object payloads)
    for (const key of ['formType', 'name', 'email', 'phone', 'company', 'service', 'message', 'website', '_gotcha']) {
      if (body[key] !== undefined && typeof body[key] !== 'string') {
        return res.status(400).json({ success: false, error: 'Invalid field format.' });
      }
    }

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
