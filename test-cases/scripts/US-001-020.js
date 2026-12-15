const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-020 direct URL to report-a renders the report', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const page = await app.get('/welcome?report=report-a', cookie);
  const body = await page.text();
  console.log('GET /welcome?report=report-a ->', page.status);
  assert.strictEqual(page.status, 200);
  for (const expected of ['Client A Q1 Report', 'Alice', 'Final', 'Client A revenue grew 12% in Q1.']) {
    console.log('contains', JSON.stringify(expected) + ':', body.includes(expected));
    assert.ok(body.includes(expected), `missing ${expected}`);
  }
});
