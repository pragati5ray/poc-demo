const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-019 logged-out session is rejected', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const logout = await app.get('/logout', cookie);
  console.log('GET /logout ->', logout.status, logout.headers.get('location'));
  assert.strictEqual(logout.status, 302);
  assert.strictEqual(logout.headers.get('location'), '/login');

  const res = await app.get('/api/reports/report-a', cookie);
  const body = await res.text();
  console.log('reused cookie GET /api/reports/report-a ->', res.status, body);
  assert.strictEqual(res.status, 401);
  assert.ok(!body.includes('Client A'), '401 response leaked report data');
});
