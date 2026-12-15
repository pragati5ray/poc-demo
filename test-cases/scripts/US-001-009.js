const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-009 forbidden and missing reports are indistinguishable', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const forbidden = await app.get('/api/reports/report-b', cookie);
  const forbiddenBody = await forbidden.text();
  const missing = await app.get('/api/reports/report-x', cookie);
  const missingBody = await missing.text();
  console.log('report-b ->', forbidden.status, forbiddenBody);
  console.log('report-x ->', missing.status, missingBody);
  assert.strictEqual(forbidden.status, 404);
  assert.strictEqual(missing.status, 404);
  assert.strictEqual(forbiddenBody, missingBody);
  assert.deepStrictEqual(JSON.parse(forbiddenBody), { error: 'Access denied' });
});
