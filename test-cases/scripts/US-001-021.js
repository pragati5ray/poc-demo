const assert = require('node:assert');
const { withApp, captureLogs } = require('./harness');

withApp('US-001-021 each denied request produces one log entry', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const logs = captureLogs();
  try {
    await app.get('/api/reports/report-b', cookie);
    await app.get('/api/reports/report-b', cookie);
  } finally {
    logs.restore();
  }
  const denials = logs.entries.filter(
    (line) => line.includes('DENIED user=user1 path=/api/reports/report-b')
  );
  console.log('denial log entries:', denials.length);
  denials.forEach((line) => console.log('log:', line));
  assert.strictEqual(denials.length, 2);
});
