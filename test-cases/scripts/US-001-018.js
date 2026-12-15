const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-018 encoded traversal ID is denied', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const res = await app.get('/api/reports/..%2F..%2Fetc%2Fpasswd', cookie);
  const body = await res.text();
  console.log('GET /api/reports/..%2F..%2Fetc%2Fpasswd ->', res.status, body);
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(JSON.parse(body), { error: 'Access denied' });
  assert.ok(!body.includes('root:'), 'response leaked file content');
});
