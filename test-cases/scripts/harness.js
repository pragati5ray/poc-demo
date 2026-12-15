const server = require('../../server');

async function withApp(name, fn) {
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, resolve);
    });
    const base = `http://localhost:${server.address().port}`;
    const app = {
      base,
      get(path, cookie) {
        return fetch(base + path, {
          headers: cookie ? { cookie } : {},
          redirect: 'manual',
        });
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
    await fn(app);
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (server.listening) {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }
  }
}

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

module.exports = { withApp, captureLogs };
