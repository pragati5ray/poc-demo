# poc-demo

A basic login demo. Users sign in with a fixed username/password and are taken to a welcome page.

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (includes npm)

## Setup and run

```bash
# 1. Install dependencies (none required, this just verifies package.json)
npm install

# 2. Build: no build step needed (plain Node.js)

# 3. Start the app
npm start
```

Then open <http://localhost:3000>.

For auto-restart on file changes during development:

```bash
npm run dev
```

To use a different port: `PORT=8080 npm start` (PowerShell: `$env:PORT=8080; npm start`).

## Usage

| Field    | Value  |
|----------|--------|
| Username | `demo` |
| Password | `demo` |

- Valid credentials redirect to `/welcome`.
- Invalid credentials return to the login page with an error message.
- `/welcome` requires login; unauthenticated visits redirect to `/login`.
- `/logout` ends the session.

## Tests

```bash
npm test
```

## Project structure

- `server.js` – HTTP server, login/logout/welcome routes, in-memory sessions
- `public/` – `login.html`, `welcome.html`, `styles.css`
- `server.test.js` – login flow test

> Demo only: credentials are hard-coded and sessions are stored in memory.