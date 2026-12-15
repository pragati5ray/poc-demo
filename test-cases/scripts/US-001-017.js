const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-017 report IDs are case sensitive', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const res = await app.get('/api/reports/REPORT-A', cookie);
  const body = await res.text();
  console.log('GET /api/reports/REPORT-A ->', res.status, body);
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(JSON.parse(body), { error: 'Access denied' });
});
