const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-014 user1 with a wrong password is rejected', async (app) => {
  const { res, cookie } = await app.login('user1', 'wrong-password');
  console.log('POST /login wrong password ->', res.status, res.headers.get('location'), 'cookie:', cookie);
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.get('location'), '/login?error=1');
  assert.strictEqual(cookie, null);

  const page = await app.get('/welcome');
  console.log('GET /welcome without session ->', page.status, page.headers.get('location'));
  assert.strictEqual(page.status, 302);
  assert.strictEqual(page.headers.get('location'), '/login');
});
