const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

test('GET / and /contact render the Dec 5 CASPRO Express site with casprollc2022@gmail.com', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /casprollc2022@gmail\.com/);
    assert.match(homeHtml, /\(346\) 645-3445/);
    assert.doesNotMatch(homeHtml, /contacto@consultingsp\.us/);

    const contactRes = await fetch(`${baseUrl}/contact`);
    assert.equal(contactRes.status, 200);
    const contactHtml = await contactRes.text();
    assert.match(contactHtml, /id="contactForm"/);

    const servicesRes = await fetch(`${baseUrl}/services`);
    assert.equal(servicesRes.status, 200);
    const servicesHtml = await servicesRes.text();
    assert.doesNotMatch(servicesHtml, /<<<<<<</);

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal((await healthRes.json()).status, 'ok');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('POST /api/contact validates required fields and ignores honeypot spam', async () => {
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
        formType: 'contact',
        name: 'Spam Bot',
        email: 'bot@example.com',
        message: 'Spam message',
        website: 'http://spam.example',
      }),
    });
    assert.equal(spamRes.status, 200);
    assert.equal((await spamRes.json()).success, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
