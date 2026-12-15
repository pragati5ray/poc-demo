const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-003 admin reads report-a through the API', async (app) => {
  const { cookie } = await app.login('demo', 'demo');
  const res = await app.get('/api/reports/report-a', cookie);
  const body = await res.json();
  console.log('GET /api/reports/report-a ->', res.status, JSON.stringify(body));
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.title, 'Client A Q1 Report');
  assert.strictEqual(body.owner, 'Alice');
  assert.strictEqual(body.status, 'Final');
  assert.strictEqual(body.summary, 'Client A revenue grew 12% in Q1.');
});
