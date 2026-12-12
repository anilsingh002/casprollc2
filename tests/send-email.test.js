const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  createSendEmailHandler,
  resolveSmtpConfig,
  buildEmailMessage,
} = require('../api/send-email');
const { createAppServer, loadDotEnv, resolveStaticFile } = require('../server');

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(chunk = '') {
      this.body += chunk;
    },
    json() {
      return JSON.parse(this.body);
    },
  };
}

const VALID_ENV = {
  SMTP_HOST: 'smtp.gmail.com',
  SMTP_PORT: '465',
  SMTP_SECURE: 'true',
  SMTP_USER: 'casprollc2022@gmail.com',
  SMTP_PASS: 'app-password-1234',
};

test('rejects GET requests with 405', async () => {
  const handler = createSendEmailHandler({ env: VALID_ENV });
  const res = createMockRes();
  await handler({ method: 'GET' }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.json().ok, false);
});

test('handles OPTIONS preflight with 204', async () => {
  const handler = createSendEmailHandler({ env: VALID_ENV });
  const res = createMockRes();
  await handler({ method: 'OPTIONS' }, res);
  assert.equal(res.statusCode, 204);
});

test('returns 400 on invalid JSON string body', async () => {
  const handler = createSendEmailHandler({ env: VALID_ENV });
  const res = createMockRes();
  await handler({ method: 'POST', body: '{bad json' }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.json().ok, false);
});

test('sends discovery form email directly to casprollc2022@gmail.com', async () => {
  const sentMessages = [];
  const handler = createSendEmailHandler({
    env: VALID_ENV,
    createTransport: (opts) => ({
      async sendMail(mail) {
        sentMessages.push({ opts, mail });
      },
    }),
  });

  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        formType: 'discovery',
        fullName: 'Sarah <Jenkins>',
        email: 'sarah@company.com',
        practice: 'Cloud Migration & DevOps',
        message: 'Need EKS migration help',
        triggerLabel: 'Schedule Discovery',
        sourcePage: '/services.html',
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.json().ok, true);
  assert.equal(sentMessages.length, 1);

  const { opts, mail } = sentMessages[0];
  assert.equal(opts.host, 'smtp.gmail.com');
  assert.equal(opts.port, 465);
  assert.equal(opts.secure, true);
  assert.equal(mail.to, 'casprollc2022@gmail.com');
  assert.equal(mail.replyTo, 'sarah@company.com');
  assert.match(mail.subject, /\[CASPRO Discovery Request\] Sarah <Jenkins>/);
  assert.match(mail.html, /Sarah &lt;Jenkins&gt;/);
  assert.match(mail.text, /CTA Trigger: Schedule Discovery/);
});

test('sends contact/RFP form email with all fields', async () => {
  const sentMessages = [];
  const handler = createSendEmailHandler({
    env: VALID_ENV,
    createTransport: () => ({
      async sendMail(mail) {
        sentMessages.push(mail);
      },
    }),
  });

  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        formType: 'contact',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@enterprise.com',
        phone: '+1 407 555 0100',
        company: 'Acme Health',
        practice: 'SAP Security, GRC & Access Governance',
        budget: '$50,000 - $100,000',
        message: 'SOX audit readiness Q3',
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(sentMessages.length, 1);
  assert.match(sentMessages[0].subject, /\[CASPRO RFP \/ Contact\] John Doe \(Acme Health\)/);
  assert.match(sentMessages[0].text, /Budget Range: \$50,000 - \$100,000/);
});

test('sends newsletter subscription email', async () => {
  const sentMessages = [];
  const handler = createSendEmailHandler({
    env: VALID_ENV,
    createTransport: () => ({
      async sendMail(mail) {
        sentMessages.push(mail);
      },
    }),
  });

  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        formType: 'newsletter',
        email: 'cto@example.com',
        sourcePage: '/index.html',
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(sentMessages.length, 1);
  assert.equal(sentMessages[0].subject, '[CASPRO Newsletter] cto@example.com');
});

test('silently ignores honeypot spam submissions', async () => {
  let called = false;
  const handler = createSendEmailHandler({
    env: VALID_ENV,
    createTransport: () => ({
      async sendMail() {
        called = true;
      },
    }),
  });

  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        formType: 'discovery',
        fullName: 'Bot',
        email: 'bot@spam.example',
        _gotcha: 'http://spam.example',
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(called, false);
});

test('returns 500 when SMTP credentials are not configured', async () => {
  const handler = createSendEmailHandler({ env: {} });
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        formType: 'discovery',
        fullName: 'Jane Doe',
        email: 'jane@example.com',
      },
    },
    res
  );

  assert.equal(res.statusCode, 500);
  assert.equal(res.json().code, 'SMTP_NOT_CONFIGURED');
  assert.match(res.json().error, /SMTP email credentials are not configured/);
});

test('returns 502 when SMTP sendMail fails', async () => {
  const handler = createSendEmailHandler({
    env: VALID_ENV,
    createTransport: () => ({
      async sendMail() {
        throw new Error('Authentication failed');
      },
    }),
  });

  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      body: {
        formType: 'discovery',
        fullName: 'Jane Doe',
        email: 'jane@example.com',
      },
    },
    res
  );

  assert.equal(res.statusCode, 502);
  assert.equal(res.json().ok, false);
});

test('resolveSmtpConfig infers Gmail host and defaults recipient', () => {
  const config = resolveSmtpConfig({
    SMTP_USER: 'casprollc2022@gmail.com',
    SMTP_PASS: 'abcd efgh ijkl mnop',
  });
  assert.equal(config.host, 'smtp.gmail.com');
  assert.equal(config.port, 465);
  assert.equal(config.secure, true);
  assert.equal(config.auth.pass, 'abcdefghijklmnop');
  assert.equal(config.to, 'casprollc2022@gmail.com');
});

test('local server serves clean URLs, blocks sensitive files, and routes /api/send-email', async () => {
  const sentMessages = [];
  const server = createAppServer({
    sendEmailHandler: createSendEmailHandler({
      env: VALID_ENV,
      createTransport: () => ({
        async sendMail(mail) {
          sentMessages.push(mail);
        },
      }),
    }),
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const contactRes = await fetch(`${baseUrl}/contact`);
    assert.equal(contactRes.status, 200);
    assert.match(await contactRes.text(), /id="contactForm"/);

    const blockedRes = await fetch(`${baseUrl}/server.js`);
    assert.equal(blockedRes.status, 404);

    const emailRes = await fetch(`${baseUrl}/api/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'discovery',
        fullName: 'Local Test',
        email: 'local@example.com',
        message: 'Testing local server',
      }),
    });
    assert.equal(emailRes.status, 200);
    assert.equal((await emailRes.json()).ok, true);
    assert.equal(sentMessages.length, 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('loadDotEnv parses .env entries without overriding existing environment variables', () => {
  const tmpFile = path.join(os.tmpdir(), `caspro-env-${Date.now()}.env`);
  fs.writeFileSync(tmpFile, '# comment\nSMTP_USER="from-file@gmail.com"\nSMTP_PASS=\'secret\'\n', 'utf8');
  try {
    const target = { SMTP_USER: 'already-set@gmail.com' };
    loadDotEnv(tmpFile, target);
    assert.equal(target.SMTP_USER, 'already-set@gmail.com');
    assert.equal(target.SMTP_PASS, 'secret');
  } finally {
    fs.unlinkSync(tmpFile);
  }
});

test('resolveStaticFile blocks internal paths', () => {
  assert.equal(resolveStaticFile('/.env'), null);
  assert.equal(resolveStaticFile('/api/send-email.js'), null);
  assert.ok(resolveStaticFile('/contact'));
});

test('all HTML pages with .open-discovery-modal include #discoveryModal and named inputs', () => {
  const root = path.resolve(__dirname, '..');
  const htmlFiles = ['index.html', 'services.html', 'about.html', 'case-studies.html', 'contact.html'];

  for (const file of htmlFiles) {
    const content = fs.readFileSync(path.join(root, file), 'utf8');
    if (content.includes('open-discovery-modal')) {
      assert.ok(content.includes('id="discoveryModal"'), `${file} is missing #discoveryModal`);
      assert.ok(content.includes('id="modalContactForm"'), `${file} is missing #modalContactForm`);
      assert.ok(content.includes('name="fullName"'), `${file} modal is missing name="fullName"`);
      assert.ok(content.includes('name="email"'), `${file} modal is missing name="email"`);
    }
  }

  const contactHtml = fs.readFileSync(path.join(root, 'contact.html'), 'utf8');
  for (const field of ['firstName', 'lastName', 'email', 'company', 'message']) {
    assert.ok(
      contactHtml.includes(`name="${field}"`),
      `contact.html #contactForm is missing name="${field}"`
    );
  }
});
