const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createSendEmailHandler } = require('./api/send-email');

const ROOT_DIR = __dirname;
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const BLOCKED_PREFIXES = ['/api/', '/tests/', '/node_modules/', '/.'];
const BLOCKED_FILES = new Set(['/server.js', '/package.json', '/package-lock.json', '/vercel.json']);

/**
 * Loads KEY=VALUE pairs from a .env file into targetEnv without overriding existing keys.
 * @param {string} envPath
 * @param {Record<string, string | undefined>} targetEnv
 */
function loadDotEnv(envPath = path.join(ROOT_DIR, '.env'), targetEnv = process.env) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (targetEnv[key] === undefined) {
      targetEnv[key] = value;
    }
  }
}

/**
 * Resolves a URL pathname safely to a static file inside ROOT_DIR.
 * @param {string} pathname
 * @returns {string | null}
 */
function resolveStaticFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const normalized = path.posix.normalize(decoded);
  if (
    BLOCKED_FILES.has(normalized) ||
    BLOCKED_PREFIXES.some((prefix) => normalized.startsWith(prefix))
  ) {
    return null;
  }

  const candidates =
    normalized === '/'
      ? ['index.html']
      : [normalized.slice(1), `${normalized.slice(1)}.html`];

  for (const relPath of candidates) {
    const fullPath = path.resolve(ROOT_DIR, relPath);
    if (!fullPath.startsWith(ROOT_DIR + path.sep)) continue;
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      return fullPath;
    }
  }
  return null;
}

/**
 * Creates the local development HTTP server serving static pages and /api/send-email.
 */
function createAppServer({ env = process.env, sendEmailHandler } = {}) {
  const emailHandler = sendEmailHandler || createSendEmailHandler({ env });

  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname === '/api/send-email' || url.pathname === '/api/send-email/') {
      await emailHandler(req, res);
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Method Not Allowed');
      return;
    }

    const filePath = resolveStaticFile(url.pathname);
    if (!filePath) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

if (require.main === module) {
  loadDotEnv();
  const port = Number.parseInt(process.env.PORT || '3000', 10) || 3000;
  const server = createAppServer({ env: process.env });
  server.listen(port, () => {
    console.log(`CASPRO website running at http://localhost:${port}`);
  });
}

module.exports = { createAppServer, loadDotEnv, resolveStaticFile };
