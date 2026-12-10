const test = require('node:test');
const assert = require('node:assert');
const server = require('./server');

test('login flow', async (t) => {
  await new Promise((r) => server.listen(0, r));
  t.after(() => server.close());
  const base = `http://localhost:${server.address().port}`;
  const post = (body) =>
    fetch(`${base}/login`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

  let res = await fetch(`${base}/welcome`, { redirect: 'manual' });
  assert.strictEqual(res.headers.get('location'), '/login');

  res = await post('username=demo&password=wrong');
  assert.strictEqual(res.headers.get('location'), '/login?error=1');

  res = await post('username=demo&password=demo');
  assert.strictEqual(res.headers.get('location'), '/welcome');
  const cookie = res.headers.get('set-cookie').split(';')[0];

  res = await fetch(`${base}/welcome`, { headers: { cookie } });
  assert.strictEqual(res.status, 200);
  assert.match(await res.text(), /Welcome, demo!/);
});
