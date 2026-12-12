const express = require('express');
const nodemailer = require('nodemailer');
const { sanitizeText, isValidEmail, createRateLimiter } = require('../utils/security');
const { company, BASE_URL } = require('../data/siteData');

const router = express.Router();

const ALLOWED_ORIGINS = new Set([
  'https://www.casprollc.com',
  'https://casprollc.com',
  'https://casprollc2.vercel.app',
]);

const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
});

function isAllowedOrigin(origin) {
  if (!origin) return true; // Same-origin or direct tool call without Origin header
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (/^https:\/\/casprollc2(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+-anil-68d8\.vercel\.app$/i.test(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
}

function resolveSmtpConfig(env = process.env) {
  const user = sanitizeText(env.SMTP_USER || env.GMAIL_USER || '', 254);
  const rawPass = String(env.SMTP_PASS || env.GMAIL_APP_PASSWORD || '').trim().slice(0, 500);
  const inferredHost = user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '';
  const host = sanitizeText(env.SMTP_HOST || inferredHost, 255);
  const pass =
    host.toLowerCase() === 'smtp.gmail.com' && /^[a-z0-9]{4}(?: [a-z0-9]{4}){3}$/i.test(rawPass)
      ? rawPass.replace(/ /g, '')
      : rawPass;

  if (!host || !user || !pass) return null;

  const port = Number.parseInt(env.SMTP_PORT || '465', 10) || 465;
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465;
  const to = sanitizeText(env.CONTACT_TO_EMAIL || company.email, 254);
  const from = String(env.SMTP_FROM || '').trim().slice(0, 254) || `"CASPRO Website" <${user}>`;
  return { host, port, secure, auth: { user, pass }, to, from };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendViaWeb3Forms(accessKey, payload, replyTo) {
  const endpoint = process.env.WEB3FORMS_ENDPOINT || 'https://api.web3forms.com/submit';
  const web3Payload = {
    access_key: accessKey,
    subject: payload._subject || 'New CASPRO Website Inquiry',
    from_name: 'CASPRO Website',
    replyto: replyTo,
  };

  for (const [key, value] of Object.entries(payload)) {
    if (!key.startsWith('_')) {
      web3Payload[key] = value;
    }
  }

  const upstream = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(web3Payload),
    signal: AbortSignal.timeout(8000),
  });

  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok || data.success === false || data.success === 'false') {
    const err = new Error(data.message || 'Web3Forms delivery failed.');
    err.statusCode = 502;
    throw err;
  }
  return data;
}

async function sendViaSmtp(smtpConfig, payload, replyTo) {
  const transporter = nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: smtpConfig.auth,
  });

  const rows = Object.entries(payload)
    .filter(([key]) => !key.startsWith('_'))
    .map(([key, value]) => [key.replace(/_/g, ' '), String(value ?? '')]);

  const text = rows.map(([label, value]) => `${label}: ${value}`).join('\n');
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; max-width: 680px;">
      <h2 style="margin: 0 0 12px; color: #d97706;">${escapeHtml(payload._subject || 'New CASPRO Submission')}</h2>
      <table style="border-collapse: collapse; width: 100%; font-size: 14px;">
        ${rows
          .map(
            ([label, value]) => `
          <tr>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: 600; background: #f8fafc; width: 200px; text-transform: capitalize; vertical-align: top;">${escapeHtml(label)}</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; white-space: pre-wrap;">${escapeHtml(value)}</td>
          </tr>`
          )
          .join('')}
      </table>
    </div>
  `;

  await transporter.sendMail({
    from: smtpConfig.from,
    to: smtpConfig.to,
    replyTo,
    subject: payload._subject || 'New CASPRO Website Inquiry',
    text,
    html,
  });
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
    for (const key of ['formType', 'name', 'email', 'phone', 'company', 'service', 'message', 'sourcePage', 'website', '_gotcha']) {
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
    const sourcePage = sanitizeText(body.sourcePage || '/', 200);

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
        source_page: sourcePage,
        target_sla: company.sla,
      };
    } else if (formType === 'newsletter') {
      payload = {
        _subject: `New Newsletter Subscription: ${email}`,
        email,
        source_page: sourcePage,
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
        source_page: sourcePage,
        target_sla: company.sla,
      };
    }

    const smtpConfig = resolveSmtpConfig(process.env);
    if (smtpConfig) {
      await sendViaSmtp(smtpConfig, payload, email);
      return res.json({
        success: true,
        message: 'Thanks! We received your inquiry and will reply within 24 hours.',
      });
    }

    const web3FormsKey = String(process.env.WEB3FORMS_ACCESS_KEY || '').trim();
    if (web3FormsKey) {
      await sendViaWeb3Forms(web3FormsKey, payload, email);
      return res.json({
        success: true,
        message: 'Thanks! We received your inquiry and will reply within 24 hours.',
      });
    }

    if (!process.env.FORMSUBMIT_ENDPOINT) {
      return res.status(503).json({
        success: false,
        code: 'EMAIL_PROVIDER_NOT_CONFIGURED',
        error:
          'Server email provider is not configured yet. Set WEB3FORMS_ACCESS_KEY (or SMTP_USER and SMTP_PASS) in Vercel Environment Variables.',
      });
    }

    const targetEndpoint = process.env.FORMSUBMIT_ENDPOINT;

    const upstream = await fetch(targetEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: BASE_URL,
        Referer: `${BASE_URL}/contact`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok || data.success === false || data.success === 'false') {
      return res.status(502).json({
        success: false,
        code: 'UPSTREAM_DELIVERY_FAILED',
        error:
          data.message ||
          'Message delivery failed upstream. Please call (346) 645-3445 or email us directly.',
      });
    }

    return res.json({
      success: true,
      message: 'Thanks! We received your inquiry and will reply within 24 hours.',
    });
  } catch (err) {
    const status = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
    return res.status(status).json({
      success: false,
      error:
        status === 502 && err && err.message
          ? err.message
          : 'Unable to send message right now. Please call (346) 645-3445 directly.',
    });
  }
});

module.exports = router;
