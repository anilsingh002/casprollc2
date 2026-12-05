/**
 * Security utilities: input sanitization, validation, honeypot & in-memory rate limiting.
 */

const rateBuckets = new Map();

/**
 * Strip HTML tags, control characters, and limit string length safely.
 * Prevents XSS payloads and email header injection (\r / \n).
 */
function sanitizeText(value, maxLength = 500, allowNewlines = false) {
  if (typeof value !== 'string') return '';
  let clean = value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');

  if (!allowNewlines) {
    clean = clean.replace(/[\r\n]+/g, ' ');
  } else {
    clean = clean.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  }

  return clean.trim().slice(0, maxLength);
}

/**
 * Strict email validation (RFC-safe practical pattern + length limit).
 */
function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  if (email.length < 5 || email.length > 254) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email);
}

/**
 * Lightweight sliding-window in-memory rate limiter middleware for API routes.
 */
function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 12 } = {}) {
  return (req, res, next) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp = (typeof forwarded === 'string' ? forwarded.split(',')[0] : req.ip || 'unknown').trim();
    const now = Date.now();

    // Periodic cleanup to keep memory bounded
    if (rateBuckets.size > 1000) {
      for (const [ip, entry] of rateBuckets.entries()) {
        if (now > entry.resetAt) rateBuckets.delete(ip);
      }
    }

    const current = rateBuckets.get(clientIp);
    if (!current || now > current.resetAt) {
      rateBuckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (current.count >= max) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please wait a few minutes or call (346) 645-3445 directly.',
      });
    }

    current.count += 1;
    return next();
  };
}

module.exports = {
  sanitizeText,
  isValidEmail,
  createRateLimiter,
};
