const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const VALID_USER = 'demo';
const VALID_PASS = 'demo';
const PUBLIC_DIR = path.join(__dirname, 'public');

// In-memory sessions: token -> username
const sessions = new Map();

function parseCookies(req) {
  const cookies = {};
  (req.headers.cookie || '').split(';').forEach((part) => {
    const [k, ...v] = part.trim().split('=');
    if (k) cookies[k] = decodeURIComponent(v.join('='));
  });
  return cookies;
}

function getUser(req) {
  return sessions.get(parseCookies(req).sid);
}

function redirect(res, location, headers = {}) {
  res.writeHead(302, { Location: location, ...headers });
  res.end();
}

function sendFile(res, file, user) {
  fs.readFile(path.join(PUBLIC_DIR, file), 'utf8', (err, html) => {
    if (err) {
      res.writeHead(500);
      return res.end('Server error');
    }
    const escaped = user ? user.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`) : '';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html.replace('{{username}}', escaped));
  });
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
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && (pathname === '/' || pathname === '/login')) {
    return getUser(req) ? redirect(res, '/welcome') : sendFile(res, 'login.html');
  }

  if (req.method === 'POST' && pathname === '/login') {
    return readBody(req, (params) => {
      if (params.get('username') === VALID_USER && params.get('password') === VALID_PASS) {
        const sid = crypto.randomBytes(24).toString('hex');
        sessions.set(sid, VALID_USER);
        return redirect(res, '/welcome', { 'Set-Cookie': `sid=${sid}; HttpOnly; Path=/; SameSite=Lax` });
      }
      redirect(res, '/login?error=1');
    });
  }

  if (req.method === 'GET' && pathname === '/welcome') {
    const user = getUser(req);
    return user ? sendFile(res, 'welcome.html', user) : redirect(res, '/login');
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
