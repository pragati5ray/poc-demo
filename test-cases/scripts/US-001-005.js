const assert = require('node:assert');
const { withApp, captureLogs } = require('./harness');

withApp('US-001-005 successful read is not logged as a denial', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const logs = captureLogs();
  let res;
  let body;
  try {
    res = await app.get('/api/reports/report-a', cookie);
    body = await res.text();
  } finally {
    logs.restore();
  }
  const denials = logs.entries.filter((line) => line.includes('DENIED'));
  console.log('GET /api/reports/report-a ->', res.status);
  console.log('denial log lines:', denials.length);
  assert.strictEqual(res.status, 200);
  assert.match(body, /Client A Q1 Report/);
  assert.strictEqual(denials.length, 0);
});
