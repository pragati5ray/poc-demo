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
| Username | `user1` |
| Password | `user1` |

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

## Story-to-merge workflow

The pilot story is [US-001](requirements/US-001-rbac.md). It is deliberately
incomplete: the BA must define roles, permissions, and acceptance criteria before
implementation. [test-cases/US-001.md](test-cases/US-001.md) is a placeholder;
QA will create `test-cases/US-001.json` after reviewing the story.

1. A BA opens a draft PR containing the story and adds `ba-review`.
2. After reviewing it, the BA adds `qa-review`. OpenHands writes traceable
   positive, negative, and edge cases and posts numbered gaps. Resolve gaps and remove/re-add `qa-review` to
   rerun; a BA adds `qa-passed` only after review.
3. Add `ready-for-dev` to run OpenHands implementation, unit tests, and a
   standalone test script for each case on the same branch. It posts a report
   and pushes its changes, if any.
4. CI runs `npm test`. After CI succeeds on the OpenHands development commit,
   the advancement workflow adds `ready-for-explore`. Story exploration runs
   each listed case, then OpenHands explores the app. A combined report is
   posted to the PR, with per-case logs and any captured evidence available as
   an Actions artifact. A human reviews the evidence and adds `explore-passed`
   only when satisfied.
5. Mark the PR ready and have a different reviewer approve and merge it.

Labels are triggers and human attestations, not an authorization system. The
`gates / gates` check only verifies that `qa-passed` and `explore-passed` are
present; GitHub branch protection must separately require approval, CI, and
the `Story exploration / execute-cases` check.
If the story changes after QA sign-off, remove `qa-passed`, rerun QA, and get
BA sign-off again. Remove `explore-passed` after **any** later change and rerun
exploration. This invalidation is manual; the gate does not detect stale labels.
Remove and re-add a trigger label to rerun a stage. Do not advance on a blocked
or failed report. An implementation with no commit cannot auto-advance.

### Case and evidence format

Story filenames must start with an ID such as `US-001` (for example,
`requirements/US-001-rbac.md`). The QA stage writes the matching
`test-cases/US-001.json`; this JSON is the authoritative list of cases to
execute. Any Markdown files are explanatory, not additional executable cases.
Use unique IDs of the form `<story-id>-<number>`. Every story needs at least
one positive, one negative, and one edge case; each needs an acceptance
criterion, title, non-empty steps, and expected result. For example:

```json
{
  "story": "US-001",
  "cases": [
    { "id": "US-001-001", "category": "positive", "criterion": "AC-1", "title": "Allowed access", "steps": ["Open an allowed page"], "expected": "Access is allowed" },
    { "id": "US-001-002", "category": "negative", "criterion": "AC-1", "title": "Denied access", "steps": ["Open a forbidden page"], "expected": "Access is denied" },
    { "id": "US-001-003", "category": "edge", "criterion": "AC-1", "title": "Missing resource", "steps": ["Open a missing page"], "expected": "The specified error is shown" }
  ]
}
```

This is a format example, not approved RBAC behavior. Developers create
`test-cases/scripts/<case-id>.js` for each case. Each standalone script must
exercise the app, assert the expected outcome, print evidence, clean up, and
exit nonzero on failure. The runner executes every case independently with a
60-second timeout and saves its command, exit code, stdout, and stderr. Scripts
that produce no output are blocked. The runner marks remaining cases blocked
if the 15-minute execution budget is exhausted. Do not put real credentials
or sensitive data in cases, output, or screenshots.

The check fails for missing or invalid manifests, duplicate IDs, missing
categories or scripts, failed or blocked cases, or missing, failed, blocked, or
incomplete exploratory results. It runs on PR updates and label changes, so a
new commit cannot reuse the previous commit's check; reruns can incur LLM cost.
Until `qa-passed` and `ready-for-explore` are present, the check fails without
running the agent. Stories are selected from changed `requirements/US-*` and
`test-cases/US-*` files in the PR; a PR without a matching story fails.

The runner verifies execution and captures output, but cannot prove that a
generated script meaningfully tests its criterion or that an agent's
observations are accurate. Reviewers must check scripts and evidence. A valid
manifest also cannot guarantee coverage of every conceivable scenario.

### Repository setup

- Merge these workflows into `main` before piloting. Create the labels
  `ba-review`, `qa-review`, `qa-passed`, `ready-for-dev`,
  `ready-for-explore`, and `explore-passed` in GitHub.
- Add the Actions secret `LLM_API_KEY` using an OpenHands LLM API key, not an
  OpenHands Cloud API key. The workflows use the OpenHands provider.
  Add `AUTOMATION_TOKEN` for a dedicated GitHub identity with repository
  contents and pull-request read/write, and issues read/write access. It must
  be allowed to push to the PR branch and add labels. A GitHub App installation
  token or suitably scoped PAT is needed: events caused by `GITHUB_TOKEN` do
  not normally trigger the next workflow. Rotate the secret as appropriate.
- Protect `main`: require a pull request, at least one approval from someone
  other than its author, and the `CI / test`, `gates / gates`, and
  `Story exploration / execute-cases` checks. Restrict
  who can bypass protection and manage labels. Availability depends on the
  repository's GitHub plan and visibility.
- The agent workflows run only on same-repository PRs. Use them only for
  trusted branches and contributors: the agent executes PR code and uses an
  LLM key, and the publishing step has a write token. Fork PRs require a
  separately reviewed, trusted process. Never use production credentials or data.
- The QA, development, and exploratory workflows execute OpenHands using the
  SDK. Agent output and successful workflow status are not substitutes for
  human review.
