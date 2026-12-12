const nodemailer = require('nodemailer');

const DEFAULT_RECIPIENT = 'casprollc2022@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Escapes HTML special characters to prevent injection in HTML email bodies.
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Normalizes and trims a string field, enforcing a maximum length.
 * @param {unknown} value
 * @param {number} maxLength
 * @returns {string}
 */
function cleanField(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/**
 * Parses JSON body safely across Vercel / Node runtimes.
 * @param {import('http').IncomingMessage & { body?: unknown }} req
 * @returns {Promise<Record<string, unknown>>}
 */
async function parseRequestBody(req) {
  if (Buffer.isBuffer(req.body)) {
    const raw = req.body.toString('utf8').trim();
    return raw ? JSON.parse(raw) : {};
  }
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

/**
 * Validates and normalizes incoming form submission data.
 * @param {Record<string, unknown>} payload
 */
function validatePayload(payload) {
  const formType = cleanField(payload.formType || 'discovery', 40).toLowerCase();
  const honeypot = cleanField(payload._gotcha || payload.website, 200);
  if (honeypot) {
    return { isSpam: true };
  }

  const email = cleanField(payload.email, 254);
  if (!EMAIL_REGEX.test(email)) {
    return { error: 'Please provide a valid email address.' };
  }

  if (formType === 'newsletter') {
    return {
      data: {
        formType: 'newsletter',
        email,
        sourcePage: cleanField(payload.sourcePage, 200),
      },
    };
  }

  if (formType === 'contact') {
    const firstName = cleanField(payload.firstName, 120);
    const lastName = cleanField(payload.lastName, 120);
    const company = cleanField(payload.company, 200);
    const message = cleanField(payload.message, 5000);

    if (!firstName || !lastName) {
      return { error: 'First name and last name are required.' };
    }
    if (!company) {
      return { error: 'Company or organization name is required.' };
    }
    if (!message) {
      return { error: 'Project overview and requirements are required.' };
    }

    return {
      data: {
        formType: 'contact',
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        email,
        phone: cleanField(payload.phone, 60),
        company,
        practice: cleanField(payload.practice, 200),
        budget: cleanField(payload.budget, 120),
        message,
        sourcePage: cleanField(payload.sourcePage, 200),
      },
    };
  }

  // Default: discovery modal form
  const fullName = cleanField(payload.fullName || payload.name, 200);
  if (!fullName) {
    return { error: 'Full name is required.' };
  }

  return {
    data: {
      formType: 'discovery',
      fullName,
      email,
      practice: cleanField(payload.practice, 200),
      message: cleanField(payload.message, 5000),
      triggerLabel: cleanField(payload.triggerLabel, 160),
      sourcePage: cleanField(payload.sourcePage, 200),
    },
  };
}

/**
 * Resolves SMTP configuration from environment variables.
 * @param {NodeJS.ProcessEnv} env
 */
function resolveSmtpConfig(env = process.env) {
  const user = cleanField(env.SMTP_USER || env.GMAIL_USER, 254);
  const rawPass = cleanField(env.SMTP_PASS || env.GMAIL_APP_PASSWORD, 500);
  const inferredHost = user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '';
  const host = cleanField(env.SMTP_HOST || inferredHost, 255);
  const pass =
    host.toLowerCase() === 'smtp.gmail.com' && /^[a-z0-9]{4}(?: [a-z0-9]{4}){3}$/i.test(rawPass)
      ? rawPass.replace(/ /g, '')
      : rawPass;
  const port = Number.parseInt(env.SMTP_PORT || '465', 10) || 465;
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465;
  const to = cleanField(env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT, 254);
  const from = cleanField(env.SMTP_FROM, 254) || (user ? `"CASPRO Website" <${user}>` : '');

  if (!host || !user || !pass) {
    return null;
  }

  return { host, port, secure, auth: { user, pass }, to, from };
}

/**
 * Builds email subject, plain text, and HTML content from validated form data.
 * @param {ReturnType<typeof validatePayload>['data']} data
 */
function buildEmailMessage(data) {
  const rows = [];

  if (data.formType === 'newsletter') {
    rows.push(['Submission Type', 'Enterprise Insights Newsletter']);
    rows.push(['Subscriber Email', data.email]);
    if (data.sourcePage) rows.push(['Source Page', data.sourcePage]);
  } else if (data.formType === 'contact') {
    rows.push(['Submission Type', 'Enterprise RFP / Contact Inquiry']);
    rows.push(['Name', data.fullName]);
    rows.push(['Corporate Email', data.email]);
    if (data.phone) rows.push(['Phone', data.phone]);
    rows.push(['Company / Organization', data.company]);
    if (data.practice) rows.push(['Primary Service Practice', data.practice]);
    if (data.budget) rows.push(['Budget Range', data.budget]);
    rows.push(['Project Overview', data.message]);
    if (data.sourcePage) rows.push(['Source Page', data.sourcePage]);
  } else {
    rows.push(['Submission Type', 'Discovery Consultation Request']);
    rows.push(['Full Name', data.fullName]);
    rows.push(['Work Email', data.email]);
    if (data.practice) rows.push(['Primary Practice', data.practice]);
    if (data.message) rows.push(['Project Summary', data.message]);
    if (data.triggerLabel) rows.push(['CTA Trigger', data.triggerLabel]);
    if (data.sourcePage) rows.push(['Source Page', data.sourcePage]);
  }

  const subjectPrefix =
    data.formType === 'newsletter'
      ? '[CASPRO Newsletter]'
      : data.formType === 'contact'
        ? '[CASPRO RFP / Contact]'
        : '[CASPRO Discovery Request]';

  const subjectDetail =
    data.formType === 'newsletter'
      ? data.email
      : data.company
        ? `${data.fullName} (${data.company})`
        : data.fullName;

  const subject = `${subjectPrefix} ${subjectDetail}`;
  const text = rows.map(([label, value]) => `${label}: ${value}`).join('\n');

  const htmlRows = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: 600; background: #f8fafc; width: 200px; vertical-align: top;">${escapeHtml(label)}</td>
          <td style="padding: 8px 12px; border: 1px solid #e2e8f0; white-space: pre-wrap;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; max-width: 680px;">
      <h2 style="margin: 0 0 12px; color: #0284c7;">New CASPRO Website Submission</h2>
      <table style="border-collapse: collapse; width: 100%; font-size: 14px;">
        ${htmlRows}
      </table>
    </div>
  `;

  return { subject, text, html };
}

/**
 * Creates the Vercel serverless handler (with injectable transport/env for testing).
 */
function createSendEmailHandler({
  createTransport = nodemailer.createTransport.bind(nodemailer),
  env = process.env,
} = {}) {
  return async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ ok: false, error: 'Method not allowed. Use POST.' }));
      return;
    }

    let payload;
    try {
      payload = await parseRequestBody(req);
    } catch {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }));
      return;
    }

    const validation = validatePayload(payload);
    if (validation.isSpam) {
      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, message: 'Submission received.' }));
      return;
    }
    if (validation.error) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: validation.error }));
      return;
    }

    const smtpConfig = resolveSmtpConfig(env);
    if (!smtpConfig) {
      res.statusCode = 500;
      res.end(
        JSON.stringify({
          ok: false,
          code: 'SMTP_NOT_CONFIGURED',
          error:
            'SMTP email credentials are not configured on the server. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in .env or Vercel Environment Variables.',
        })
      );
      return;
    }

    const { subject, text, html } = buildEmailMessage(validation.data);

    try {
      const transporter = createTransport({
        host: smtpConfig.host,
        port: smtpConfig.port,
        secure: smtpConfig.secure,
        auth: smtpConfig.auth,
      });

      await transporter.sendMail({
        from: smtpConfig.from,
        to: smtpConfig.to,
        replyTo: validation.data.email,
        subject,
        text,
        html,
      });

      res.statusCode = 200;
      res.end(JSON.stringify({ ok: true, message: 'Email sent successfully.' }));
    } catch (err) {
      console.error('SMTP sendMail error:', err);
      res.statusCode = 502;
      res.end(
        JSON.stringify({
          ok: false,
          error: 'Unable to send email via SMTP server. Please verify SMTP settings or try again shortly.',
        })
      );
    }
  };
}

module.exports = createSendEmailHandler();
module.exports.createSendEmailHandler = createSendEmailHandler;
module.exports.validatePayload = validatePayload;
module.exports.resolveSmtpConfig = resolveSmtpConfig;
module.exports.buildEmailMessage = buildEmailMessage;
