const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-016 empty report ID is denied without a server error', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const res = await app.get('/api/reports/', cookie);
  const body = await res.text();
  console.log('GET /api/reports/ ->', res.status, body);
  assert.ok(res.status < 500, 'must not return a 5xx');
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(JSON.parse(body), { error: 'Access denied' });
  assert.ok(!body.includes('Client'), 'response leaked report data');
});
