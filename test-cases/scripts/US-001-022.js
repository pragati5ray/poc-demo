const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-022 role differences between user1 and admin', async (app) => {
  const user1 = await app.login('user1', 'user1');
  const denied = await app.get('/api/reports/report-b', user1.cookie);
  const deniedBody = await denied.json();

  const admin = await app.login('demo', 'demo');
  const allowed = await app.get('/api/reports/report-b', admin.cookie);
  const allowedBody = await allowed.json();

  console.log('user1 ->', denied.status, JSON.stringify(deniedBody));
  console.log('demo ->', allowed.status, allowedBody.title);
  assert.strictEqual(denied.status, 404);
  assert.deepStrictEqual(deniedBody, { error: 'Access denied' });
  assert.strictEqual(allowed.status, 200);
  assert.strictEqual(allowedBody.title, 'Client B Q1 Report');
});
