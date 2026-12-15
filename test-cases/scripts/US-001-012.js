const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-012 user1 download of report-b returns 404 Access denied', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const res = await app.get('/api/reports/report-b/download', cookie);
  const body = await res.json();
  console.log('GET /api/reports/report-b/download ->', res.status, JSON.stringify(body));
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(body, { error: 'Access denied' });
});
