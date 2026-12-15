const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-001 user1 login shows username and role', async (app) => {
  const { res, cookie } = await app.login('user1', 'user1');
  console.log('POST /login ->', res.status, res.headers.get('location'), 'cookie:', Boolean(cookie));
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.get('location'), '/welcome');
  assert.ok(cookie, 'expected a session cookie');

  const page = await app.get('/welcome', cookie);
  const body = await page.text();
  console.log('GET /welcome ->', page.status);
  console.log('shows username:', body.includes('Welcome, user1!'), 'shows role:', body.includes('client-a'));
  assert.strictEqual(page.status, 200);
  assert.match(body, /Welcome, user1!/);
  assert.match(body, /client-a/);
});
