const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-010 unauthenticated API read returns 401', async (app) => {
  const res = await app.get('/api/reports/report-a');
  const body = await res.text();
  console.log('GET /api/reports/report-a without session ->', res.status, body);
  assert.strictEqual(res.status, 401);
  assert.ok(!body.includes('Client A'), '401 response leaked report data');
  assert.deepStrictEqual(JSON.parse(body), { error: 'Unauthorized' });
});
