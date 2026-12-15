const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-007 user1 sees Access denied for report-b in the UI', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const page = await app.get('/welcome?report=report-b', cookie);
  const body = await page.text();
  console.log('GET /welcome?report=report-b ->', page.status);
  console.log('contains Access denied:', body.includes('Access denied'));
  assert.strictEqual(page.status, 200);
  assert.match(body, /Access denied/);
  for (const leaked of ['Client B Q1 Report', 'Bob', 'Confidential', 'merger plan', 'Client B']) {
    console.log('leaks', JSON.stringify(leaked) + ':', body.includes(leaked));
    assert.ok(!body.includes(leaked), `denied page leaked ${leaked}`);
  }
});
