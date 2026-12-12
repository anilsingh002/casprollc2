const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const app = require('../src/app');

test('all pages render cleanly with casprollc2022@gmail.com and #discoveryModal', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    for (const route of ['/', '/about', '/services', '/case-studies', '/roi-calculator', '/contact', '/privacy', '/terms', '/security']) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected 200 for ${route}`);
      const html = await res.text();
      assert.match(html, /casprollc2022@gmail\.com/, `Missing email on ${route}`);
      assert.match(html, /id="discoveryModal"/, `Missing #discoveryModal on ${route}`);
      assert.match(html, /id="modalContactForm"/, `Missing #modalContactForm on ${route}`);
      assert.doesNotMatch(html, /contacto@consultingsp\.us/, `Legacy email found on ${route}`);
      assert.doesNotMatch(html, /<<<<<<</, `Conflict marker found on ${route}`);
    }

    const contactHtml = await (await fetch(`${baseUrl}/contact`)).text();
    assert.match(contactHtml, /id="contactForm"/);

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal((await healthRes.json()).status, 'ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('POST /api/contact validates required fields, ignores honeypot, and dispatches without _captcha', async () => {
  const receivedBodies = [];
  const stubUpstream = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    receivedBodies.push(JSON.parse(Buffer.concat(chunks).toString('utf8')));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: 'true', message: 'The form was submitted successfully.' }));
  });

  await new Promise((resolve) => stubUpstream.listen(0, '127.0.0.1', resolve));
  const prevEndpoint = process.env.FORMSUBMIT_ENDPOINT;
  process.env.FORMSUBMIT_ENDPOINT = `http://127.0.0.1:${stubUpstream.address().port}/ajax/casprollc2022@gmail.com`;

  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const badEmailRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'Test User',
        email: 'bad-email',
        message: 'Hello world',
      }),
    });
    assert.equal(badEmailRes.status, 400);
    assert.equal((await badEmailRes.json()).success, false);

    const spamRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'discovery',
        name: 'Spam Bot',
        email: 'bot@example.com',
        message: 'Spam message',
        website: 'http://spam.example',
      }),
    });
    assert.equal(spamRes.status, 200);
    assert.equal((await spamRes.json()).success, true);
    assert.equal(receivedBodies.length, 0);

    const discoveryRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'discovery',
        name: 'Sarah Jenkins',
        email: 'sarah@company.com',
        service: 'Cloud Migration & DevOps',
        message: 'Need architecture discovery',
        sourcePage: '/services',
      }),
    });
    assert.equal(discoveryRes.status, 200);
    assert.equal((await discoveryRes.json()).success, true);
    assert.equal(receivedBodies.length, 1);
    assert.equal(receivedBodies[0].name, 'Sarah Jenkins');
    assert.equal(receivedBodies[0].email, 'sarah@company.com');
    assert.equal(receivedBodies[0].area_of_interest, 'Cloud Migration & DevOps');
    assert.equal(receivedBodies[0]._captcha, undefined);

    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'contact',
        name: 'John Doe',
        email: 'john@enterprise.com',
        phone: '+1 346 555 0199',
        company: 'Acme Corp',
        service: 'SAP Security, GRC & Access Governance',
        message: 'SOX audit readiness inquiry',
        sourcePage: '/contact',
      }),
    });
    assert.equal(contactRes.status, 200);
    assert.equal((await contactRes.json()).success, true);
    assert.equal(receivedBodies.length, 2);
    assert.equal(receivedBodies[1].company, 'Acme Corp');
    assert.equal(receivedBodies[1]._captcha, undefined);
  } finally {
    if (prevEndpoint === undefined) {
      delete process.env.FORMSUBMIT_ENDPOINT;
    } else {
      process.env.FORMSUBMIT_ENDPOINT = prevEndpoint;
    }
    await new Promise((resolve) => server.close(resolve));
    await new Promise((resolve) => stubUpstream.close(resolve));
  }
});

test('POST /api/contact delivers via WEB3FORMS_ACCESS_KEY when configured and returns 503 when unconfigured', async () => {
  const web3Bodies = [];
  const stubWeb3 = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    web3Bodies.push(JSON.parse(Buffer.concat(chunks).toString('utf8')));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, message: 'Email sent successfully!' }));
  });

  await new Promise((resolve) => stubWeb3.listen(0, '127.0.0.1', resolve));
  const prevKey = process.env.WEB3FORMS_ACCESS_KEY;
  const prevEndpoint = process.env.WEB3FORMS_ENDPOINT;
  const prevFs = process.env.FORMSUBMIT_ENDPOINT;
  delete process.env.FORMSUBMIT_ENDPOINT;

  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    delete process.env.WEB3FORMS_ACCESS_KEY;
    const unconfiguredRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'discovery',
        name: 'No Key',
        email: 'nokey@example.com',
        message: 'Check unconfigured',
      }),
    });
    assert.equal(unconfiguredRes.status, 503);
    assert.equal((await unconfiguredRes.json()).code, 'EMAIL_PROVIDER_NOT_CONFIGURED');

    process.env.WEB3FORMS_ACCESS_KEY = 'test-access-key-123';
    process.env.WEB3FORMS_ENDPOINT = `http://127.0.0.1:${stubWeb3.address().port}/submit`;

    const okRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'discovery',
        name: 'Sarah Jenkins',
        email: 'sarah@company.com',
        service: 'Cloud Migration & DevOps',
        message: 'Fast Web3Forms delivery test',
        sourcePage: '/services',
      }),
    });
    assert.equal(okRes.status, 200);
    assert.equal((await okRes.json()).success, true);
    assert.equal(web3Bodies.length, 1);
    assert.equal(web3Bodies[0].access_key, 'test-access-key-123');
    assert.equal(web3Bodies[0].replyto, 'sarah@company.com');
    assert.equal(web3Bodies[0].area_of_interest, 'Cloud Migration & DevOps');
  } finally {
    if (prevKey === undefined) delete process.env.WEB3FORMS_ACCESS_KEY;
    else process.env.WEB3FORMS_ACCESS_KEY = prevKey;
    if (prevEndpoint === undefined) delete process.env.WEB3FORMS_ENDPOINT;
    else process.env.WEB3FORMS_ENDPOINT = prevEndpoint;
    if (prevFs === undefined) delete process.env.FORMSUBMIT_ENDPOINT;
    else process.env.FORMSUBMIT_ENDPOINT = prevFs;
    await new Promise((resolve) => server.close(resolve));
    await new Promise((resolve) => stubWeb3.close(resolve));
  }
});

test('public/js/main.js avoids honeypot input[type="text"] collision and _captcha', () => {
  const mainJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'main.js'), 'utf8');
  assert.doesNotMatch(mainJs, /input\[type="text"\]/);
  assert.doesNotMatch(mainJs, /_captcha/);
  assert.match(mainJs, /api\.web3forms\.com\/submit/);
});

test('rendered HTML exposes caspro-web3forms-key meta when WEB3FORMS_ACCESS_KEY is set', async () => {
  const prevKey = process.env.WEB3FORMS_ACCESS_KEY;
  process.env.WEB3FORMS_ACCESS_KEY = 'demo-key-xyz';
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    const html = await (await fetch(`http://127.0.0.1:${server.address().port}/`)).text();
    assert.match(html, /<meta name="caspro-web3forms-key" content="demo-key-xyz">/);
  } finally {
    if (prevKey === undefined) delete process.env.WEB3FORMS_ACCESS_KEY;
    else process.env.WEB3FORMS_ACCESS_KEY = prevKey;
    await new Promise((resolve) => server.close(resolve));
  }
});
