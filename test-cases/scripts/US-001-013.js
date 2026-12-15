const assert = require('node:assert');
const { withApp, captureLogs } = require('./harness');

withApp('US-001-013 denied API attempt is logged', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const logs = captureLogs();
  try {
    await app.get('/api/reports/report-b', cookie);
  } finally {
    logs.restore();
  }
  const denial = logs.entries.find((line) => line.includes('DENIED'));
  console.log('denial log:', denial || '(none)');
  assert.ok(denial, 'expected a denial log entry');
  assert.match(
    denial,
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z DENIED user=user1 path=\/api\/reports\/report-b$/
  );
});
