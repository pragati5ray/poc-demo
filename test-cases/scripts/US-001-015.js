const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-015 invalid report ID in the UI shows Access denied', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const page = await app.get('/welcome?report=report-x', cookie);
  const body = await page.text();
  console.log('GET /welcome?report=report-x ->', page.status);
  console.log('contains Access denied:', body.includes('Access denied'));
  assert.strictEqual(page.status, 200);
  assert.match(body, /Access denied/);
  for (const leaked of ['Client A Q1 Report', 'Client B Q1 Report', 'Alice', 'Bob', 'Confidential', 'merger plan']) {
    console.log('leaks', JSON.stringify(leaked) + ':', body.includes(leaked));
    assert.ok(!body.includes(leaked), `denied page leaked ${leaked}`);
  }
});
