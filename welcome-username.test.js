const test = require('node:test');
const assert = require('node:assert/strict');
const server = require('./server');

const label = (username) => `Logged in as: ${username}`;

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
    post(path, body) {
      return fetch(base + path, {
        method: 'POST',
        redirect: 'manual',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(body).toString(),
      });
    },
    async login(username, password) {
      const res = await this.post('/login', { username, password });
      const setCookie = res.headers.get('set-cookie');
      return { res, cookie: setCookie ? setCookie.split(';')[0] : null };
    },
  };
}

test('US-003 logged-in username on the welcome dashboard', async (t) => {
  const app = await startApp(t);

  await t.test('AC-1: demo sees "Logged in as: demo" after login', async () => {
    const { res, cookie } = await app.login('demo', 'demo');
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), '/welcome');
    assert.ok(cookie);

    const page = await app.get('/welcome', cookie);
    const body = await page.text();
    assert.equal(page.status, 200);
    assert.ok(body.includes(label('demo')));
  });

  await t.test('AC-2: user1 sees "Logged in as: user1" after login', async () => {
    const { cookie } = await app.login('user1', 'user1');
    const page = await app.get('/welcome', cookie);
    const body = await page.text();
    assert.equal(page.status, 200);
    assert.ok(body.includes(label('user1')));
  });

  await t.test('label is server-rendered with no unresolved template tokens', async () => {
    const { cookie } = await app.login('demo', 'demo');
    const body = await (await app.get('/welcome', cookie)).text();
    assert.ok(!body.includes('{{'));
    assert.match(body, /<p class="logged-in" id="logged-in-as">Logged in as: demo<\/p>/);
  });

  await t.test('query string cannot override the displayed username', async () => {
    const { cookie } = await app.login('user1', 'user1');
    for (const path of ['/welcome?username=admin', '/welcome?user=demo']) {
      const body = await (await app.get(path, cookie)).text();
      assert.ok(body.includes(label('user1')), `${path} lost the session label`);
      assert.ok(!body.includes(label('admin')));
      assert.ok(!body.includes(label('demo')));
    }
  });

  await t.test('dashboard keeps role, report links, and logout for both accounts', async () => {
    for (const [username, role] of [['demo', 'admin'], ['user1', 'client-a']]) {
      const { cookie } = await app.login(username, username);
      const body = await (await app.get('/welcome', cookie)).text();
      assert.ok(body.includes(label(username)));
      assert.match(body, new RegExp(`Role: <strong>${role}</strong>`));
      assert.match(body, /href="\/welcome\?report=report-a"/);
      assert.match(body, /href="\/welcome\?report=report-b"/);
      assert.match(body, /href="\/logout"/);
    }
  });

  await t.test('the label appears exactly once per response', async () => {
    const { cookie } = await app.login('user1', 'user1');
    for (let i = 0; i < 3; i += 1) {
      const body = await (await app.get('/welcome', cookie)).text();
      assert.equal(body.split(label('user1')).length - 1, 1);
    }
  });

  await t.test('AC-3: unauthenticated /welcome redirects to /login without a label', async () => {
    const page = await app.get('/welcome');
    const body = await page.text();
    assert.equal(page.status, 302);
    assert.equal(page.headers.get('location'), '/login');
    assert.ok(!body.includes('Logged in as:'));
    assert.ok(!body.includes('user1'));
    assert.ok(!body.includes('demo'));
  });

  await t.test('forged session cookie is treated as unauthenticated', async () => {
    const page = await app.get('/welcome', 'sid=deadbeef');
    assert.equal(page.status, 302);
    assert.equal(page.headers.get('location'), '/login');
    assert.ok(!(await page.text()).includes('Logged in as:'));
  });

  await t.test('failed logins never render the label', async () => {
    const attempts = [
      ['demo', 'wrong-password'],
      ['demo2', 'demo2'],
      ['User1', 'user1'],
      [' user1 ', 'user1'],
    ];
    for (const [username, password] of attempts) {
      const { res, cookie } = await app.login(username, password);
      const body = await res.text();
      assert.equal(res.status, 302, `${username} should be redirected`);
      assert.equal(res.headers.get('location'), '/login?error=1');
      assert.equal(cookie, null, `${username} must not receive a session`);
      assert.ok(!body.includes('Logged in as:'));
    }
  });

  await t.test('logout removes the label for the old session cookie', async () => {
    const { cookie } = await app.login('demo', 'demo');
    assert.ok((await (await app.get('/welcome', cookie)).text()).includes(label('demo')));

    const logout = await app.get('/logout', cookie);
    assert.equal(logout.status, 302);
    assert.equal(logout.headers.get('location'), '/login');

    const after = await app.get('/welcome', cookie);
    assert.equal(after.status, 302);
    assert.equal(after.headers.get('location'), '/login');
    assert.ok(!(await after.text()).includes(label('demo')));
  });

  await t.test('separate sessions show only their own username', async () => {
    const demo = await app.login('demo', 'demo');
    const user1 = await app.login('user1', 'user1');

    const demoBody = await (await app.get('/welcome', demo.cookie)).text();
    const user1Body = await (await app.get('/welcome', user1.cookie)).text();
    assert.ok(demoBody.includes(label('demo')));
    assert.ok(!demoBody.includes(label('user1')));
    assert.ok(user1Body.includes(label('user1')));
    assert.ok(!user1Body.includes(label('demo')));

    await app.get('/logout', demo.cookie);
    const user1After = await app.get('/welcome', user1.cookie);
    assert.equal(user1After.status, 200);
    assert.ok((await user1After.text()).includes(label('user1')));
  });

  await t.test('root redirect leads to a dashboard with the label', async () => {
    const { cookie } = await app.login('demo', 'demo');
    const root = await app.get('/', cookie);
    assert.equal(root.status, 302);
    assert.equal(root.headers.get('location'), '/welcome');

    const body = await (await app.get('/welcome', cookie)).text();
    assert.ok(body.includes(label('demo')));
  });

  await t.test('trailing slash and non-GET /welcome keep returning 404', async () => {
    const { cookie } = await app.login('demo', 'demo');
    const slash = await app.get('/welcome/', cookie);
    assert.equal(slash.status, 404);

    const post = await app.post('/welcome', {});
    assert.equal(post.status, 404);
  });

  await t.test('US-001 regression: denied report keeps the label and leaks nothing', async () => {
    const { cookie } = await app.login('user1', 'user1');
    const body = await (await app.get('/welcome?report=report-b', cookie)).text();
    assert.ok(body.includes(label('user1')));
    assert.match(body, /Access denied/);
    for (const leaked of ['Client A Q1 Report', 'Client B Q1 Report', 'Alice', 'Bob', 'Confidential', 'merger plan']) {
      assert.ok(!body.includes(leaked), `page leaked ${leaked}`);
    }
  });

  await t.test('US-001 regression: report links and logout still work', async () => {
    const { cookie } = await app.login('demo', 'demo');
    const report = await app.get('/welcome?report=report-a', cookie);
    const body = await report.text();
    assert.equal(report.status, 200);
    assert.ok(body.includes(label('demo')));
    assert.ok(body.includes('Client A Q1 Report'));

    const logout = await app.get('/logout', cookie);
    assert.equal(logout.status, 302);
    assert.equal(logout.headers.get('location'), '/login');
  });

  await t.test('label styles are served with wrapping for narrow screens', async () => {
    const res = await app.get('/styles.css');
    const css = await res.text();
    assert.equal(res.status, 200);
    assert.match(css, /\.logged-in\s*\{[^}]*overflow-wrap:\s*anywhere/);
  });
});
