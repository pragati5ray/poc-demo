const assert = require('node:assert/strict');

const BASE = process.env.BASE_URL || 'http://localhost:12000';
const results = [];

function get(path, cookie, options = {}) {
  return fetch(BASE + path, {
    redirect: 'manual',
    ...options,
    headers: { ...(cookie ? { cookie } : {}), ...(options.headers || {}) },
  });
}

async function login(username, password) {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password }).toString(),
  });
  const setCookie = res.headers.get('set-cookie');
  return { res, cookie: setCookie ? setCookie.split(';')[0] : null };
}

async function run(id, title, fn) {
  try {
    const evidence = await fn();
    results.push({ id, title, status: 'PASS', evidence });
    console.log(`PASS ${id} ${title}`);
    console.log(`     ${evidence}`);
  } catch (error) {
    results.push({ id, title, status: 'FAIL', evidence: error.message });
    console.log(`FAIL ${id} ${title}`);
    console.log(`     ${error.message}`);
  }
}

(async () => {
  await run('ISSUE-010-001', 'user1 dashboard exposes a logout control after login', async () => {
    const { res, cookie } = await login('user1', 'user1');
    assert.equal(res.status, 302, 'login status');
    assert.equal(res.headers.get('location'), '/welcome', 'login redirect');
    assert.ok(cookie, 'session cookie issued');
    const page = await get('/welcome', cookie);
    const html = await page.text();
    assert.equal(page.status, 200, 'welcome status');
    assert.match(html, /Welcome, user1!/);
    assert.match(html, /Role: <strong>client-a<\/strong>/);
    assert.match(html, /<a class="button" href="\/logout">Log out<\/a>/);
    return 'login 302 -> /welcome; dashboard shows role client-a and logout link href="/logout" labelled "Log out"';
  });

  await run('ISSUE-010-002', 'clicking logout redirects to the login form', async () => {
    const { cookie } = await login('user1', 'user1');
    const logout = await get('/logout', cookie);
    assert.equal(logout.status, 302, 'logout status');
    assert.equal(logout.headers.get('location'), '/login', 'logout redirect');
    const page = await get('/login');
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.match(html, /<h1>Login<\/h1>/);
    assert.match(html, /name="username"/);
    return 'GET /logout -> 302 Location /login; GET /login -> 200 with login form';
  });

  await run('ISSUE-010-003', 'old session cannot reopen the dashboard after logout', async () => {
    const { cookie } = await login('user1', 'user1');
    await get('/logout', cookie);
    const page = await get('/welcome', cookie);
    assert.equal(page.status, 302, 'welcome status after logout');
    assert.equal(page.headers.get('location'), '/login');
    return 'GET /welcome with pre-logout cookie -> 302 Location /login';
  });

  await run('ISSUE-010-004', 'old session cannot read protected report API after logout', async () => {
    const { cookie } = await login('user1', 'user1');
    await get('/logout', cookie);
    for (const path of ['/api/reports/report-a', '/api/reports/report-a/download']) {
      const res = await get(path, cookie);
      const body = await res.json();
      assert.equal(res.status, 401, `${path} status`);
      assert.deepEqual(body, { error: 'Unauthorized' });
    }
    return 'GET /api/reports/report-a and /download with pre-logout cookie -> 401 {"error":"Unauthorized"}';
  });

  await run('ISSUE-010-005', 'admin demo account can log out the same way', async () => {
    const { res, cookie } = await login('demo', 'demo');
    assert.equal(res.status, 302);
    const dash = await get('/welcome', cookie);
    const html = await dash.text();
    assert.match(html, /Welcome, demo!/);
    assert.match(html, /Role: <strong>admin<\/strong>/);
    assert.match(html, /href="\/logout"/);
    const logout = await get('/logout', cookie);
    assert.equal(logout.status, 302);
    assert.equal(logout.headers.get('location'), '/login');
    const after = await get('/welcome', cookie);
    assert.equal(after.status, 302);
    return 'demo/admin: dashboard shows logout link; logout 302 -> /login; old cookie redirected from /welcome';
  });

  await run('ISSUE-010-006', 'logging in again after logout creates a working new session', async () => {
    const first = await login('user1', 'user1');
    await get('/logout', first.cookie);
    const second = await login('user1', 'user1');
    assert.notEqual(second.cookie, first.cookie, 'session id must change');
    const page = await get('/welcome', second.cookie);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Welcome, user1!/);
    return `new sid differs from logged-out sid; GET /welcome with new sid -> 200`;
  });

  await run('ISSUE-010-007', 'logout expires the session cookie', async () => {
    const { cookie } = await login('user1', 'user1');
    const logout = await get('/logout', cookie);
    const setCookie = logout.headers.get('set-cookie') || '';
    assert.match(setCookie, /^sid=;/, 'cookie cleared');
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /Path=\//);
    assert.match(setCookie, /Max-Age=0/);
    return `Set-Cookie: ${setCookie}`;
  });

  await run('ISSUE-010-008', 'logging out one user leaves another user session valid', async () => {
    const user1 = await login('user1', 'user1');
    const admin = await login('demo', 'demo');
    await get('/logout', user1.cookie);
    const adminPage = await get('/welcome', admin.cookie);
    assert.equal(adminPage.status, 200);
    assert.match(await adminPage.text(), /Welcome, demo!/);
    const user1Page = await get('/welcome', user1.cookie);
    assert.equal(user1Page.status, 302);
    return 'user1 logout 302; demo session still 200 on /welcome; user1 cookie 302';
  });

  await run('ISSUE-010-009', 'logout without a session does not fail', async () => {
    const logout = await get('/logout');
    assert.equal(logout.status, 302);
    assert.equal(logout.headers.get('location'), '/login');
    const page = await get('/login');
    assert.equal(page.status, 200);
    return 'GET /logout with no cookie -> 302 Location /login; GET /login -> 200';
  });

  await run('ISSUE-010-010', 'replaying a logged-out session id is rejected', async () => {
    const { cookie } = await login('user1', 'user1');
    await get('/logout', cookie);
    const api = await get('/api/reports/report-a', cookie);
    assert.equal(api.status, 401);
    assert.deepEqual(await api.json(), { error: 'Unauthorized' });
    const ui = await get('/welcome', cookie);
    assert.equal(ui.status, 302);
    return 'replayed sid: API 401 {"error":"Unauthorized"}, UI 302 /login (server-side invalidation)';
  });

  await run('ISSUE-010-011', 'forged or malformed session ids do not break logout', async () => {
    const victim = await login('user1', 'user1');
    for (const cookie of ['sid=deadbeefdeadbeef', 'sid', 'sid=', 'other=1']) {
      const res = await get('/logout', cookie);
      assert.equal(res.status, 302, `${cookie} status`);
      assert.equal(res.headers.get('location'), '/login');
    }
    const victimPage = await get('/welcome', victim.cookie);
    assert.equal(victimPage.status, 200, 'unrelated session must survive');
    return 'forged/malformed cookies -> 302 /login, no 5xx; unrelated valid session still 200';
  });

  await run('ISSUE-010-012', 'repeated logout is idempotent', async () => {
    const { cookie } = await login('user1', 'user1');
    const first = await get('/logout', cookie);
    const second = await get('/logout', cookie);
    for (const res of [first, second]) {
      assert.equal(res.status, 302);
      assert.equal(res.headers.get('location'), '/login');
    }
    return 'two consecutive GET /logout calls -> 302 /login each, no 5xx';
  });

  await run('ISSUE-010-013', 'logout works when the request has no cookie header', async () => {
    const http = require('node:http');
    const status = await new Promise((resolve, reject) => {
      const req = http.request(`${BASE}/logout`, { method: 'GET' }, (res) => {
        res.resume();
        resolve({ status: res.statusCode, location: res.headers.location });
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(status.status, 302);
    assert.equal(status.location, '/login');
    return 'raw GET /logout without Cookie header -> 302 Location /login';
  });

  await run('ISSUE-010-014', 'logout via POST also ends the session (method not restricted)', async () => {
    const { cookie } = await login('user1', 'user1');
    const res = await get('/logout', cookie, { method: 'POST' });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), '/login');
    const after = await get('/welcome', cookie);
    assert.equal(after.status, 302);
    return 'POST /logout -> 302 /login and session invalidated; route accepts any HTTP method (observation)';
  });

  await run('ISSUE-010-015', 'logout with a query string cannot be turned into an open redirect', async () => {
    const { cookie } = await login('user1', 'user1');
    const res = await get('/logout?next=https://example.com', cookie);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get('location'), '/login');
    const after = await get('/welcome', cookie);
    assert.equal(after.status, 302);
    return 'GET /logout?next=https://example.com -> 302 Location /login (fixed redirect), session invalidated';
  });

  await run('ISSUE-010-016', 'two sessions of the same user are independent on logout', async () => {
    const one = await login('user1', 'user1');
    const two = await login('user1', 'user1');
    assert.notEqual(one.cookie, two.cookie);
    await get('/logout', one.cookie);
    const remaining = await get('/welcome', two.cookie);
    assert.equal(remaining.status, 200, 'second session must remain valid');
    const removed = await get('/welcome', one.cookie);
    assert.equal(removed.status, 302);
    return 'logout of session A leaves session B (same user) valid: 200 vs 302';
  });

  await run('ISSUE-010-017', 'dashboard logout control wording matches the current implementation', async () => {
    const { cookie } = await login('user1', 'user1');
    const html = await (await get('/welcome', cookie)).text();
    assert.match(html, />Log out<\/a>/);
    assert.ok(!/>Sign Out</.test(html), 'Sign Out wording is not present');
    return 'dashboard label is "Log out"; "Sign Out" is absent (conflicts with open PR #9 / US-002 wording)';
  });

  const failed = results.filter((r) => r.status === 'FAIL');
  console.log(`\nSUMMARY cases=${results.length} passed=${results.length - failed.length} failed=${failed.length}`);
  if (failed.length) {
    console.log(failed.map((r) => `${r.id}: ${r.evidence}`).join('\n'));
    process.exit(1);
  }
})();
