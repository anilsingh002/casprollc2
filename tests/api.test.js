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

test('public/js/main.js avoids honeypot input[type="text"] collision and _captcha', () => {
  const mainJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'main.js'), 'utf8');
  assert.doesNotMatch(mainJs, /input\[type="text"\]/);
  assert.doesNotMatch(mainJs, /_captcha/);
});
