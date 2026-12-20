const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');

const pageRoutes = require('./routes/pages');
const apiRoutes = require('./routes/api');
const { BASE_URL, company, navLinks, pagesMeta, buildJsonLd } = require('./data/siteData');

const app = express();

// Trust Vercel / reverse proxy headers
app.set('trust proxy', 1);
app.disable('x-powered-by');

// View Engine Setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

// High-Performance Gzip/Brotli Compression
app.use(compression({ threshold: 1024 }));

// Highest-Security HTTP Headers via Helmet
app.use(
  helmet({
    hsts: {
      maxAge: 63072000,
      includeSubDomains: true,
      preload: true,
    },
    frameguard: { action: 'sameorigin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    crossOriginResourcePolicy: { policy: 'same-origin' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://www.googletagmanager.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://www.google-analytics.com'],
        fontSrc: ["'self'"],
        connectSrc: [
          "'self'",
          'https://api.web3forms.com',
          'https://formsubmit.co',
          'https://www.google-analytics.com',
          'https://*.google-analytics.com',
        ],
        frameAncestors: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'", 'https://api.web3forms.com', 'https://formsubmit.co'],
        upgradeInsecureRequests: [],
      },
    },
  })
);

// Explicit Permissions-Policy
app.use((req, res, next) => {
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=(), usb=()'
  );
  next();
});

// Strict body limits to mitigate payload DoS
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));

// Canonical trailing-slash normalization (301 redirect /about/ -> /about)
app.use((req, res, next) => {
  if (req.path.length > 1 && req.path.endsWith('/')) {
    const cleanPath = req.path.slice(0, -1);
    const query = req.url.slice(req.path.length);
    return res.redirect(301, cleanPath + query);
  }
  return next();
});

// High-speed static assets serving (dotfiles denied for security)
const publicDir = path.join(__dirname, '..', 'public');
app.use(
  '/assets',
  express.static(path.join(publicDir, 'assets'), {
    maxAge: '365d',
    immutable: true,
    dotfiles: 'deny',
  })
);
app.use(
  express.static(publicDir, {
    maxAge: '7d',
    dotfiles: 'deny',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.webmanifest') || filePath.endsWith('.ico')) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

// Cache-busting version for CSS/JS: a hash of their contents, so browsers
// fetch fresh files after every deploy despite the 7-day static cache
const assetVersion = (() => {
  // Vercel exposes the deployed commit; it changes on every deploy
  const commitSha = String(process.env.VERCEL_GIT_COMMIT_SHA || '').trim();
  if (commitSha) return commitSha.slice(0, 10);

  const hash = crypto.createHash('sha1');
  let readAny = false;
  for (const file of ['css/style.css', 'js/main.js', 'js/analytics.js']) {
    try {
      hash.update(fs.readFileSync(path.join(publicDir, file)));
      readAny = true;
    } catch (err) {
      // file not bundled with this function; fall through
    }
  }
  if (!readAny) hash.update(String(Date.now()));
  return hash.digest('hex').slice(0, 10);
})();

// Expose client-side Web3Forms key if configured in environment
app.use((req, res, next) => {
  res.locals.web3FormsKey = String(process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  res.locals.assetVersion = assetVersion;
  next();
});

// Routes
app.use('/api', apiRoutes);
app.use('/', pageRoutes);

// 404 Handler (SEO-friendly noindex)
app.use((req, res) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.status(404).render('pages/404', {
    BASE_URL,
    company,
    navLinks,
    meta: {
      key: '404',
      path: req.path,
      title: 'Page Not Found | CASPRO Consulting',
      description: 'The requested page could not be found on CASPRO Consulting.',
      keywords: '',
      noindex: true,
    },
    canonicalUrl: `${BASE_URL}/`,
    jsonLd: buildJsonLd('home'),
  });
});

// Safe Production Error Handler (Zero stack trace leaks)
app.use((err, req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({
      success: false,
      error: 'Internal server error. Please try again later.',
    });
  }
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  return res.status(500).render('pages/404', {
    BASE_URL,
    company,
    navLinks,
    meta: {
      key: '500',
      path: req.path,
      title: 'Temporary Service Notice | CASPRO Consulting',
      description: 'Please try again or contact CASPRO Consulting directly.',
      keywords: '',
      noindex: true,
    },
    canonicalUrl: `${BASE_URL}/`,
    jsonLd: buildJsonLd('home'),
  });
});

module.exports = app;
