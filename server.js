const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const USERS = {
  demo: { password: 'demo', role: 'admin' },
  user1: { password: 'user1', role: 'client-a' },
};

const REPORTS = {
  'report-a': {
    id: 'report-a',
    title: 'Client A Q1 Report',
    owner: 'Alice',
    status: 'Final',
    summary: 'Client A revenue grew 12% in Q1.',
    client: 'client-a',
  },
  'report-b': {
    id: 'report-b',
    title: 'Client B Q1 Report',
    owner: 'Bob',
    status: 'Confidential',
    summary: 'Client B merger plan.',
    client: 'client-b',
  },
};

const DENIED_SECTION = [
  '<p class="error" role="alert">Access denied</p>',
  '<p><a href="/welcome">Back to dashboard</a></p>',
].join('\n');

const REPORT_LINKS = [
  '<p class="actions">',
  '  <a class="button" href="/welcome?report=report-a">Open Client A Report (report-a)</a>',
  '  <a class="button" href="/welcome?report=report-b">Open Client B Report (report-b)</a>',
  '</p>',
].join('\n');

// In-memory sessions: token -> username
const sessions = new Map();

function decodeCookie(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseCookies(req) {
  const cookies = {};
  (req.headers.cookie || '').split(';').forEach((part) => {
    const [k, ...v] = part.trim().split('=');
    if (k) cookies[k] = decodeCookie(v.join('='));
  });
  return cookies;
}

function getUser(req) {
  const username = sessions.get(parseCookies(req).sid);
  return Object.prototype.hasOwnProperty.call(USERS, username) ? username : undefined;
}

function canAccess(user, report) {
  return Boolean(user && report) && (user.role === 'admin' || user.role === report.client);
}

function logDenied(username, requestedPath) {
  console.log(`${new Date().toISOString()} DENIED user=${username || 'anonymous'} path=${requestedPath}`);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function redirect(res, location, headers = {}) {
  res.writeHead(302, { Location: location, ...headers });
  res.end();
}

function renderPage(res, file, values = {}) {
  fs.readFile(path.join(PUBLIC_DIR, file), 'utf8', (err, html) => {
    if (err) {
      res.writeHead(500);
      return res.end('Server error');
    }
    const body = Object.entries(values).reduce(
      (acc, [key, value]) => acc.split(`{{${key}}}`).join(value),
      html
    );
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(body);
  });
}

function sendJson(res, status, payload, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(payload));
}

function reportDetails(report) {
  return [
    '<section class="report">',
    `  <h2>${escapeHtml(report.title)}</h2>`,
    '  <dl>',
    `    <dt>Owner</dt><dd>${escapeHtml(report.owner)}</dd>`,
    `    <dt>Status</dt><dd>${escapeHtml(report.status)}</dd>`,
    '  </dl>',
    `  <p>${escapeHtml(report.summary)}</p>`,
    `  <a class="button" href="/api/reports/${encodeURIComponent(report.id)}/download">Download report</a>`,
    '</section>',
  ].join('\n');
}

function findReport(id) {
  return Object.prototype.hasOwnProperty.call(REPORTS, id) ? REPORTS[id] : null;
}

function handleReports(req, res, pathname) {
  const username = getUser(req);
  if (!username) {
    logDenied(undefined, pathname);
    return sendJson(res, 401, { error: 'Unauthorized' });
  }

  const match = /^\/api\/reports\/([^/]+)(\/download)?$/.exec(pathname);
  const report = match ? findReport(match[1]) : null;
  if (!report || !canAccess(USERS[username], report)) {
    logDenied(username, pathname);
    return sendJson(res, 404, { error: 'Access denied' });
  }

  if (match[2]) {
    return sendJson(res, 200, report, {
      'Content-Disposition': `attachment; filename="${report.id}.json"`,
    });
  }
  return sendJson(res, 200, report);
}

function readBody(req, cb) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 1e4) req.destroy();
  });
  req.on('end', () => cb(new URLSearchParams(body)));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;

  if (req.method === 'GET' && (pathname === '/' || pathname === '/login')) {
    return getUser(req) ? redirect(res, '/welcome') : renderPage(res, 'login.html');
  }

  if (req.method === 'POST' && pathname === '/login') {
    return readBody(req, (params) => {
      const username = params.get('username');
      const user = Object.prototype.hasOwnProperty.call(USERS, username) ? USERS[username] : null;
      if (user && user.password === params.get('password')) {
        const sid = crypto.randomBytes(24).toString('hex');
        sessions.set(sid, username);
        return redirect(res, '/welcome', { 'Set-Cookie': `sid=${sid}; HttpOnly; Path=/; SameSite=Lax` });
      }
      redirect(res, '/login?error=1');
    });
  }

  if (req.method === 'GET' && pathname === '/welcome') {
    const username = getUser(req);
    if (!username) return redirect(res, '/login');

    let reportSection = REPORT_LINKS;
    const reportId = url.searchParams.get('report');
    if (reportId !== null) {
      const report = findReport(reportId);
      if (report && canAccess(USERS[username], report)) {
        reportSection = `${REPORT_LINKS}\n${reportDetails(report)}`;
      } else {
        logDenied(username, req.url);
        reportSection = DENIED_SECTION;
      }
    }

    return renderPage(res, 'welcome.html', {
      username: escapeHtml(username),
      role: escapeHtml(USERS[username].role),
      reportSection,
    });
  }

  if (req.method === 'GET' && pathname.startsWith('/api/reports')) {
    return handleReports(req, res, pathname);
  }

  if (req.method === 'GET' && pathname === '/styles.css') {
    return fs.readFile(path.join(PUBLIC_DIR, 'styles.css'), (err, css) => {
      res.writeHead(err ? 500 : 200, { 'Content-Type': 'text/css' });
      res.end(err ? '' : css);
    });
  }

  if (pathname === '/logout') {
    sessions.delete(parseCookies(req).sid);
    return redirect(res, '/login', { 'Set-Cookie': 'sid=; HttpOnly; Path=/; Max-Age=0' });
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

module.exports = server;
