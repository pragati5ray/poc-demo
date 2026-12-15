const path = require('node:path');
const assert = require('node:assert/strict');
const puppeteer = require('/tmp/qa-tools/node_modules/puppeteer-core');

const BASE = process.env.BASE_URL || 'http://localhost:12000';
const SHOTS = path.join(__dirname, '..', 'screenshots');
const results = [];

async function step(id, title, fn) {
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
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });
  const page = await browser.newPage();
  const consoleErrors = [];
  const failedResponses = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push({ text: msg.text(), url: msg.location().url || '' });
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
  });

  try {
    await step('ISSUE-010-101', 'login form is shown and user1 can log in through the browser', async () => {
      await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
      await page.screenshot({ path: path.join(SHOTS, 'ISSUE-010-101-login-page.png') });
      assert.equal(await page.$eval('h1', (el) => el.textContent.trim()), 'Login');
      await page.type('#username', 'user1');
      await page.type('#password', 'user1');
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('button[type="submit"]')]);
      const heading = await page.$eval('h1', (el) => el.textContent.trim());
      assert.equal(heading, 'Welcome, user1!');
      assert.equal(page.url(), `${BASE}/welcome`);
      await page.screenshot({ path: path.join(SHOTS, 'ISSUE-010-101-dashboard.png') });
      return `URL ${page.url()}, heading "${heading}", logout link visible`;
    });

    await step('ISSUE-010-102', 'dashboard shows username, role, and the logout button', async () => {
      const role = await page.$eval('.role', (el) => el.textContent.replace(/\s+/g, ' ').trim());
      const logout = await page.$eval('a[href="/logout"]', (el) => ({ text: el.textContent.trim(), visible: Boolean(el.offsetParent) }));
      assert.equal(role, 'Role: client-a');
      assert.equal(logout.text, 'Log out');
      assert.ok(logout.visible, 'logout control is visible');
      return `role text "${role}"; visible link "${logout.text}" -> /logout`;
    });

    await step('ISSUE-010-103', 'clicking Log out returns the browser to the login form', async () => {
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('a[href="/logout"]')]);
      assert.equal(page.url(), `${BASE}/login`);
      const heading = await page.$eval('h1', (el) => el.textContent.trim());
      assert.equal(heading, 'Login');
      assert.ok(await page.$('#username'));
      const cookies = await page.cookies();
      assert.ok(!cookies.some((c) => c.name === 'sid'), 'sid cookie removed from browser');
      await page.screenshot({ path: path.join(SHOTS, 'ISSUE-010-103-after-logout.png') });
      return `URL ${page.url()}, heading "Login", login form present, sid cookie absent`;
    });

    await step('ISSUE-010-104', 'browser back / protected URL after logout cannot show the dashboard', async () => {
      await page.goto(`${BASE}/welcome`, { waitUntil: 'networkidle0' });
      assert.equal(page.url(), `${BASE}/login`);
      const body = await page.$eval('body', (el) => el.innerText);
      assert.ok(!body.includes('Welcome, user1!'), 'dashboard content must not be rendered');
      await page.screenshot({ path: path.join(SHOTS, 'ISSUE-010-104-protected-after-logout.png') });
      return `GET /welcome after logout redirected to ${page.url()}; no dashboard content rendered`;
    });

    await step('ISSUE-010-105', 'user can log in again and log out a second time', async () => {
      await page.type('#username', 'user1');
      await page.type('#password', 'user1');
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('button[type="submit"]')]);
      assert.equal(page.url(), `${BASE}/welcome`);
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('a[href="/logout"]')]);
      assert.equal(page.url(), `${BASE}/login`);
      await page.screenshot({ path: path.join(SHOTS, 'ISSUE-010-105-second-logout.png') });
      return 'second login -> /welcome, second logout -> /login';
    });

    await step('ISSUE-010-106', 'admin demo account logs out through the browser', async () => {
      await page.type('#username', 'demo');
      await page.type('#password', 'demo');
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('button[type="submit"]')]);
      assert.equal(await page.$eval('h1', (el) => el.textContent.trim()), 'Welcome, demo!');
      assert.equal(await page.$eval('.role', (el) => el.textContent.replace(/\s+/g, ' ').trim()), 'Role: admin');
      await page.screenshot({ path: path.join(SHOTS, 'ISSUE-010-106-admin-dashboard.png') });
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('a[href="/logout"]')]);
      assert.equal(page.url(), `${BASE}/login`);
      return 'demo/admin dashboard rendered, logout returned to /login';
    });

    await step('ISSUE-010-107', 'logout flow raises no unexpected browser or network errors', async () => {
      const unexpected = failedResponses.filter((line) => !line.endsWith('/favicon.ico'));
      assert.deepEqual(unexpected, [], 'unexpected failing requests');
      const unexpectedConsole = consoleErrors.filter((entry) => !entry.url.endsWith('/favicon.ico'));
      assert.deepEqual(unexpectedConsole, [], 'unexpected console errors');
      const favicon = failedResponses.filter((line) => line.endsWith('/favicon.ico'));
      return favicon.length
        ? `no application errors; only ${favicon.length} missing /favicon.ico request(s) (cosmetic, pre-existing): ${favicon.join(', ')}`
        : 'no console errors or failing requests recorded during the UI flow';
    });
    await step('ISSUE-010-108', 'browser back after logout does not restore the dashboard', async () => {
      await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
      await page.type('#username', 'user1');
      await page.type('#password', 'user1');
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('button[type="submit"]')]);
      assert.equal(page.url(), `${BASE}/welcome`);
      await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('a[href="/logout"]')]);
      await page.goBack({ waitUntil: 'networkidle0' }).catch(() => {});
      const body = await page.$eval('body', (el) => el.innerText);
      const heading = await page.$eval('h1', (el) => el.textContent.trim()).catch(() => '(none)');
      assert.ok(!body.includes('Welcome, user1!'), `dashboard content restored from history at ${page.url()} (h1 "${heading}")`);
      assert.ok(!body.includes('Client A'), 'report content restored from history');
      return `after Back, URL ${page.url()} and no dashboard/report content rendered`;
    });

    await step('ISSUE-010-110', 'restored history page cannot reach protected data after logout', async () => {
      const link = await page.$('a[href="/welcome?report=report-a"]');
      if (link) {
        await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), link.click()]);
      } else {
        await page.goto(`${BASE}/welcome?report=report-a`, { waitUntil: 'networkidle0' });
      }
      const body = await page.$eval('body', (el) => el.innerText);
      assert.equal(page.url(), `${BASE}/login`);
      assert.ok(!body.includes('Client A Q1 Report'), 'report data must not be served');
      assert.ok(!body.includes('Alice'), 'owner must not be served');
      return `post-logout attempt to open report-a ended at ${page.url()} with no report data`;
    });

    await step('ISSUE-010-109', 'logout path variants behave consistently with the routing table', async () => {
      const trailing = await page.goto(`${BASE}/logout/`, { waitUntil: 'networkidle0' });
      const trailingText = await page.$eval('body', (el) => el.innerText.trim());
      assert.equal(trailing.status(), 404);
      assert.equal(trailingText, 'Not found');
      const lower = await page.goto(`${BASE}/LOGOUT`, { waitUntil: 'networkidle0' });
      assert.equal(lower.status(), 404);
      return 'GET /logout/ and /LOGOUT -> 404 "Not found"; only exact /logout is routed (behaviour unspecified by issue)';
    });

  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => r.status === 'FAIL');
  console.log(`\nSUMMARY cases=${results.length} passed=${results.length - failed.length} failed=${failed.length}`);
  if (failed.length) process.exit(1);
})();
