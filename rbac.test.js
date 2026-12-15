const test = require('node:test');
const assert = require('node:assert/strict');
const server = require('./server');

function captureLogs() {
  const entries = [];
  const original = console.log;
  console.log = (...args) => {
    entries.push(args.join(' '));
    original(...args);
  };
  return {
    entries,
    restore() {
      console.log = original;
    },
  };
}

async function startApp(t) {
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(async () => {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  });
  const base = `http://localhost:${server.address().port}`;
  return {
    base,
    get(path, cookie) {
      return fetch(base + path, { headers: cookie ? { cookie } : {}, redirect: 'manual' });
    },
    async login(username, password) {
      const res = await fetch(`${base}/login`, {
        method: 'POST',
        redirect: 'manual',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username, password }).toString(),
      });
      const setCookie = res.headers.get('set-cookie');
      return { res, cookie: setCookie ? setCookie.split(';')[0] : null };
    },
  };
}

test('US-001 role-based access control', async (t) => {
  const app = await startApp(t);

  await t.test('user1 dashboard shows username, role, and report links', async () => {
    const { res, cookie } = await app.login('user1', 'user1');
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), '/welcome');
    assert.ok(cookie);

    const page = await app.get('/welcome', cookie);
    const body = await page.text();
    assert.equal(page.status, 200);
    assert.match(body, /Welcome, user1!/);
    assert.match(body, /client-a/);
    assert.match(body, /href="\/welcome\?report=report-a"/);
    assert.match(body, /href="\/welcome\?report=report-b"/);
  });

  await t.test('user1 can read Client A through the UI and API', async () => {
    const { cookie } = await app.login('user1', 'user1');
    const page = await app.get('/welcome?report=report-a', cookie);
    const html = await page.text();
    assert.equal(page.status, 200);
    for (const value of ['Client A Q1 Report', 'Alice', 'Final', 'Client A revenue grew 12% in Q1.']) {
      assert.ok(html.includes(value), `UI missing ${value}`);
    }

    const res = await app.get('/api/reports/report-a', cookie);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      id: 'report-a',
      title: 'Client A Q1 Report',
      owner: 'Alice',
      status: 'Final',
      summary: 'Client A revenue grew 12% in Q1.',
      client: 'client-a',
    });
  });

  await t.test('admin can read Client B through the API and download it', async () => {
    const { cookie } = await app.login('demo', 'demo');
    const res = await app.get('/api/reports/report-b', cookie);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).title, 'Client B Q1 Report');

    const download = await app.get('/api/reports/report-b/download', cookie);
    assert.equal(download.status, 200);
    assert.match(download.headers.get('content-disposition'), /attachment; filename="report-b.json"/);
    assert.equal((await download.json()).title, 'Client B Q1 Report');
  });

  await t.test('forbidden and missing reports are indistinguishable for user1', async () => {
    const { cookie } = await app.login('user1', 'user1');
    const forbidden = await app.get('/api/reports/report-b', cookie);
    const missing = await app.get('/api/reports/report-x', cookie);
    const forbiddenBody = await forbidden.text();
    assert.equal(forbidden.status, 404);
    assert.equal(missing.status, 404);
    assert.equal(forbiddenBody, await missing.text());
    assert.deepEqual(JSON.parse(forbiddenBody), { error: 'Access denied' });
  });

  await t.test('denied UI requests show Access denied without report details', async () => {
    const { cookie } = await app.login('user1', 'user1');
    for (const id of ['report-b', 'report-x']) {
      const page = await app.get(`/welcome?report=${id}`, cookie);
      const body = await page.text();
      assert.equal(page.status, 200);
      assert.match(body, /Access denied/);
      for (const leaked of ['Client A Q1 Report', 'Client B Q1 Report', 'Alice', 'Bob', 'Confidential', 'merger plan']) {
        assert.ok(!body.includes(leaked), `${id} page leaked ${leaked}`);
      }
    }
  });

  await t.test('unauthenticated API and download requests return 401', async () => {
    for (const path of ['/api/reports/report-a', '/api/reports/report-a/download']) {
      const res = await app.get(path);
      const body = await res.text();
      assert.equal(res.status, 401);
      assert.deepEqual(JSON.parse(body), { error: 'Unauthorized' });
      assert.ok(!body.includes('Client A'));
    }
  });

  await t.test('every denial is logged and successful reads are not', async () => {
    const { cookie } = await app.login('user1', 'user1');
    const logs = captureLogs();
    try {
      await app.get('/api/reports/report-b', cookie);
      await app.get('/api/reports/report-b', cookie);
      await app.get('/api/reports/report-a', cookie);
    } finally {
      logs.restore();
    }
    const denials = logs.entries.filter((line) => line.includes('DENIED'));
    assert.equal(denials.length, 2);
    for (const line of denials) {
      assert.match(
        line,
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z DENIED user=user1 path=\/api\/reports\/report-b$/
      );
    }
  });

  await t.test('unknown, case-variant, and traversal IDs are denied', async () => {
    const { cookie } = await app.login('user1', 'user1');
    for (const path of ['/api/reports/', '/api/reports/REPORT-A', '/api/reports/..%2F..%2Fetc%2Fpasswd']) {
      const res = await app.get(path, cookie);
      const body = await res.text();
      assert.equal(res.status, 404);
      assert.deepEqual(JSON.parse(body), { error: 'Access denied' });
      assert.ok(!body.includes('root:'));
    }
  });

  await t.test('logout invalidates the session and wrong passwords are rejected', async () => {
    const bad = await app.login('user1', 'wrong-password');
    assert.equal(bad.res.status, 302);
    assert.equal(bad.res.headers.get('location'), '/login?error=1');
    assert.equal(bad.cookie, null);

    const { cookie } = await app.login('user1', 'user1');
    const logout = await app.get('/logout', cookie);
    assert.equal(logout.status, 302);
    assert.equal(logout.headers.get('location'), '/login');
    const after = await app.get('/api/reports/report-a', cookie);
    assert.equal(after.status, 401);
  });
});
