# Test Cases — ISSUE-012 / US-002: Sign-out button label

PR: [#13](https://github.com/pragati5ray/poc-demo/pull/13) — branch `issue-12` → `main`
Requirement source: issue #12 ("Click on sign out button") and US-002 in [PR #9](https://github.com/pragati5ray/poc-demo/pull/9) (`.agents/skills/userstoryUS-002-signout-button.md`, not yet merged into `main`).

Criteria references:

| Ref | Source | Statement |
| --- | --- | --- |
| AC-1 | US-002 AC 1 | After logging in as `user1` / `user1`, the dashboard displays a button labelled `"Sign Out"`. |
| AC-2 | US-002 AC 2 | The old `"Logout"` label is no longer displayed on the dashboard. |
| AC-3 | US-002 AC 3 | Clicking `"Sign Out"` logs the user out and displays the login form again. |
| AC-4 | US-002 AC 4 | All existing automated unit tests (`npm test`) continue to pass. |
| REG-1 | US-001 AC 1 | `user1` can view Client A report (UI, API, download). |
| REG-2 | US-001 | `demo` (admin) can view Client B report. |
| REG-3 | US-001 AC 3 | `report-b` and `report-x` return the same `404` / `{"error":"Access denied"}` for `user1`. |
| REG-4 | US-001 AC 2 | Denied UI request shows `"Access denied"` with no report details. |
| REG-5 | US-001 | Unauthenticated report requests return `401`. |
| REG-6 | US-001 | Invalid credentials are rejected and no session is issued. |

Preconditions for every case: `PORT=12000 node server.js` running, in-memory demo data only, demo accounts `user1` / `user1` (role `client-a`) and `demo` / `demo` (role `admin`).

## Positive

| ID | Precondition | Steps | Expected result | Acceptance criterion |
| --- | --- | --- | --- | --- |
| TC-01 | App running | Log in as `user1`, open `/welcome` | A control labelled `"Sign Out"` is rendered on the dashboard | AC-1 |
| TC-02 | App running | Log in as `user1`, open `/welcome`, inspect the logout control text | No control labelled `"Logout"` / `"Log out"` remains | AC-2 |
| TC-03 | `user1` session | Follow the logout control to `/logout` | `302` redirect to `/login` | AC-3 |
| TC-04 | `user1` session | Follow `/logout`, inspect `Set-Cookie` | `sid=; HttpOnly; Path=/; Max-Age=0` clears the session cookie | AC-3 |
| TC-05 | Signed-out `user1` cookie | Request `/welcome` with the old cookie | `302` to `/login`, dashboard not rendered | AC-3 |
| TC-06 | Signed-out user | Open `/login` | `200` login form with `username` and `password` fields | AC-3 |
| TC-07 | App running | Log in as `user1`, inspect `Set-Cookie` | A fresh 48-hex-character `sid` is issued | AC-1 |
| TC-08 | `user1` session | Open `/welcome` | Shows `Welcome, user1!`, role `client-a`, and both report links | REG-1 |
| TC-09 | `user1` session | Open `/welcome?report=report-a` | Title, owner `Alice`, status `Final`, and summary rendered | REG-1 |
| TC-10 | `user1` session | `GET /api/reports/report-a` | `200` with the Client A report JSON | REG-1 |
| TC-11 | `user1` session | `GET /api/reports/report-a/download` | `200` with `Content-Disposition: attachment; filename="report-a.json"` | REG-1 |
| TC-12 | App running | Log in as `demo`, open `/welcome` | Shows `Welcome, demo!` and role `admin` | REG-2 |
| TC-13 | `demo` session | `GET /api/reports/report-b` | `200` with the Client B report JSON | REG-2 |
| TC-32 | App running | Run `npm test` | All existing unit tests pass | AC-4 |

## Negative

| ID | Precondition | Steps | Expected result | Acceptance criterion |
| --- | --- | --- | --- | --- |
| TC-14 | `user1` session | `GET /api/reports/report-b` | `404` with `{"error":"Access denied"}` | REG-3 |
| TC-15 | `user1` session | `GET /api/reports/report-b`, then `GET /api/reports/report-x` | Identical status and body for both requests | REG-3 |
| TC-16 | `user1` session | Open `/welcome?report=report-b` | Shows `"Access denied"`, leaks no title, owner, status, or summary | REG-4 |
| TC-17 | No session | `GET /api/reports/report-a` | `401` with `{"error":"Unauthorized"}` | REG-5 |
| TC-18 | No session | `POST /login` with `user1` / wrong password | `302` to `/login?error=1`, no session cookie issued | REG-6 |
| TC-19 | Signed-out `user1` cookie | Replay the old cookie against `/api/reports/report-a` | `401`, server-side session invalidated | AC-3 |
| TC-29 | No session | `POST /login` with empty username and password | `302` to `/login?error=1`, no session cookie issued | REG-6 |

## Edge

| ID | Precondition | Steps | Expected result | Acceptance criterion |
| --- | --- | --- | --- | --- |
| TC-20 | No session | `GET /logout` | `302` to `/login`, no error | AC-3 |
| TC-21 | `user1` session | `GET /logout` twice | Both requests `302` to `/login`, no `5xx` | AC-3 |
| TC-22 | `user1` session | `POST /logout` | Handled without a server error | AC-3 |
| TC-23 | No session | `GET /logout/` | Defined behaviour for the trailing-slash path (currently `404`) | AC-3 |
| TC-24 | `user1` and `demo` sessions | Sign out `user1`, then open `demo` dashboard | `demo` dashboard still `200` | AC-3 |
| TC-25 | Signed-out user | Log in again as `user1` | New session reaches `/welcome` with `Welcome, user1!` | AC-3 |
| TC-26 | App running | Request `/welcome` with `sid=not-a-real-session` | `302` to `/login` | AC-3 |
| TC-27 | App running | Request `/welcome` with a 10,000-character `sid` | `302` to `/login`, no `5xx` | AC-3 |
| TC-28 | App running | Request `/welcome` with no `Cookie` header | `302` to `/login` | AC-3 |
| TC-30 | App running | Log in as `user1` twice | Each login issues a distinct `sid` | AC-3 |
| TC-31 | No session | `GET /logout` with `sid=not-a-real-session` | `302` to `/login` | AC-3 |
