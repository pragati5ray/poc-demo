const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-004 admin reads report-b through the API', async (app) => {
  const { cookie } = await app.login('demo', 'demo');
  const res = await app.get('/api/reports/report-b', cookie);
  const body = await res.json();
  console.log('GET /api/reports/report-b ->', res.status, JSON.stringify(body));
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.title, 'Client B Q1 Report');
  assert.strictEqual(body.owner, 'Bob');
  assert.strictEqual(body.status, 'Confidential');
  assert.strictEqual(body.summary, 'Client B merger plan.');
});
