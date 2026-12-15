const assert = require('node:assert');
const { withApp } = require('./harness');

withApp('US-001-006 dashboard shows both report links', async (app) => {
  const { cookie } = await app.login('user1', 'user1');
  const page = await app.get('/welcome', cookie);
  const body = await page.text();
  console.log('GET /welcome ->', page.status);
  assert.strictEqual(page.status, 200);
  for (const link of ['href="/welcome?report=report-a"', 'href="/welcome?report=report-b"']) {
    console.log('contains', link + ':', body.includes(link));
    assert.ok(body.includes(link), `missing link ${link}`);
  }
});
