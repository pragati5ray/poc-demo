# Final QA Test Report — PR #15 (US-003)

## Overall verdict

**✅ ALL TESTS PASSED — READY FOR MERGE**

All 24 scripted QA test cases in `test-cases/US-003.md` were executed against the running application at `http://localhost:3000`. Every case passed. No blocked checks were encountered. The two non-blocking requirement gaps recorded in the test design (G-6 username trimming, G-7 trailing-slash/non-GET routing) were exercised and behaved exactly as the scripted current-behaviour expectations describe.

## Execution metadata

| Field | Value |
| --- | --- |
| Pull request | #15 — [Issue #14] Show Logged-In Username on Welcome Dashboard |
| Branch | `issue-14` |
| Commit SHA | `6dfada59b7c43c369e3059614fac5b7c77fe373a` |
| Execution date/time | 2026-12-15 23:20 UTC |
| Application under test | `http://localhost:3000` (`npm start`) |
| Test suite | `test-cases/US-003.md` — 24 cases (7 positive, 7 negative, 10 edge) |
| Accounts used | `demo` / `demo` (admin), `user1` / `user1` (client-a) |
| Runtime | Node.js v24.22.3; Chromium 156.0.8078.129 (headless CDP) |
| Overall status | **PASSED** |
| Unit tests | Not run at this stage, per the `qa-report` skill. Stability checks belong to Exploratory testing. |

## Summary metrics

| Metric | Value |
| --- | --- |
| Total QA test cases executed | 24 |
| Passed | 24 |
| Failed | 0 |
| Pass rate | 100.0% |
| Positive cases | 7 / 7 passed |
| Negative cases | 7 / 7 passed |
| Edge cases | 10 / 10 passed |
| Blocked checks | None |

## Acceptance criteria verdict

| Criterion | Verdict | Evidence |
| --- | --- | --- |
| AC-1 — `demo` sees `Logged in as: demo` | PASS | TC-01, TC-03, TC-11, TC-13, TC-17, TC-19, TC-20, TC-24 |
| AC-2 — `user1` sees `Logged in as: user1` | PASS | TC-02, TC-04, TC-05, TC-07, TC-10, TC-12, TC-14, TC-15, TC-16, TC-18, TC-21, TC-22, TC-23 |
| AC-3 — unauthenticated `/welcome` redirects to `/login` | PASS | TC-06, TC-08, TC-09 |
| US-001 RBAC regression | PASS | TC-05, TC-23, TC-24 |

## Detailed test execution matrix

| Test ID | Category | Test Scenario | Steps Executed | Expected Result | Actual Result | Status | Evidence Reference |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | positive | demo login shows the exact logged-in label | 1. Open /login. 2. Submit demo / demo. 3. Land on /welcome. | Response is 200 and the visible page text contains the exact string "Logged in as: demo". | Browser submitted demo / demo, landed on /welcome, and visible text contained "Logged in as: demo". HTTP verification returned 200. | **PASS** | qa-reports/pr-15/screenshots/TC-01-login-page.png; qa-reports/pr-15/screenshots/TC-01-demo-dashboard.png |
| TC-02 | positive | user1 login shows the exact logged-in label | 1. Open /login. 2. Submit user1 / user1. 3. Land on /welcome. | Response is 200 and the visible page text contains the exact string "Logged in as: user1". | Browser submitted user1 / user1, landed on /welcome, and visible text contained "Logged in as: user1". HTTP verification returned 200. | **PASS** | qa-reports/pr-15/screenshots/TC-02-user1-dashboard.png |
| TC-03 | positive | demo dashboard has a fully rendered label | 1. Log in as demo. 2. Request /welcome. 3. Read the returned HTML. | The label appears with the session username and no unresolved template token ({{username}}, {{role}}, {{reportSection}}) is present. | GET /welcome returned 200 with exactly one label "Logged in as: demo" and no unresolved {{...}} tokens. | **PASS** | qa-reports/pr-15/logs/TC-03.log |
| TC-04 | positive | user1 label does not contain demo | 1. Log in as user1. 2. Request /welcome. 3. Inspect the label text only. | The label shows user1; the string demo does not appear inside the logged-in-as label. | The label element contained exactly "Logged in as: user1" and did not contain demo. | **PASS** | qa-reports/pr-15/logs/TC-04.log |
| TC-05 | positive | dashboard keeps role, report links, and logout | 1. Log in as demo and user1 in separate sessions. 2. Request /welcome for each. 3. Compare the rendered dashboard. | Username label, role line (admin / client-a), both report links, and the log-out link are all still rendered for both accounts. | Both dashboards kept the username label, role line, both report links, and the log-out link. | **PASS** | qa-reports/pr-15/logs/TC-05.log |
| TC-06 | positive | unauthenticated /welcome redirects to login | 1. Request /welcome with no cookie. 2. Follow the redirect. | 302 with Location: /login; the login form is shown and no username label or dashboard content is rendered. | Unauthenticated /welcome returned 302 to /login; the browser followed the redirect to /login and rendered only the login form, with no username label or dashboard content. | **PASS** | qa-reports/pr-15/screenshots/TC-06-unauthenticated-redirect-login.png; qa-reports/pr-15/logs/TC-06.log |
| TC-07 | positive | label is server-rendered with JavaScript disabled | 1. Log in as user1. 2. Request /welcome with JavaScript disabled in the browser. 3. Read the page. | The username label is present in the server-rendered HTML (no client-side script required). | With JavaScript disabled, the browser rendered the server-side label "Logged in as: user1"; no client-side script was needed. | **PASS** | qa-reports/pr-15/screenshots/TC-07-user1-dashboard-js-disabled.png; qa-reports/pr-15/logs/TC-07.log |
| TC-08 | negative | no cookie produces no label | 1. Request GET /welcome with no cookie header. | 302 to /login; the response body contains no "Logged in as:" text and no username. | GET /welcome without a cookie returned 302 to /login with an empty body and no username or label. | **PASS** | qa-reports/pr-15/logs/TC-08.log |
| TC-09 | negative | forged session cookie is rejected | 1. Request GET /welcome with the forged cookie sid=deadbeef. | Treated as unauthenticated: 302 to /login, no username rendered, no session accepted. | The forged sid=deadbeef cookie was treated as unauthenticated: 302 to /login with no username rendered. | **PASS** | qa-reports/pr-15/logs/TC-09.log |
| TC-10 | negative | query string cannot override the username | 1. Log in as user1. 2. Request /welcome?username=admin and /welcome?user=demo. | The label still shows user1; query-string input cannot override the displayed username. | Both query-string variants kept the label "Logged in as: user1"; neither override was rendered. | **PASS** | qa-reports/pr-15/logs/TC-10.log |
| TC-11 | negative | wrong password is rejected without a label | 1. Submit demo / wrong-password on /login. 2. Inspect the redirect target. | 302 to /login?error=1, no sid cookie issued, and no "Logged in as:" label anywhere in the response. | demo / wrong-password returned 302 to /login?error=1, issued no sid cookie, and rendered no label. | **PASS** | qa-reports/pr-15/logs/TC-11.log |
| TC-12 | negative | unknown account is rejected | 1. Submit demo2 / demo2. | Login is rejected with 302 to /login?error=1; no dashboard and no username label are served. | demo2 / demo2 returned 302 to /login?error=1, issued no sid cookie, and served no dashboard or label. | **PASS** | qa-reports/pr-15/logs/TC-12.log |
| TC-13 | negative | logout removes the label for the old cookie | 1. Log in as demo and confirm the label. 2. Request /logout. 3. Re-request /welcome with the old cookie. | After logout the old cookie yields 302 to /login; the previously shown "Logged in as: demo" label is no longer served. | The demo label was visible before logout; /logout returned 302 to /login; the browser and the old cookie both then landed on /login with no demo label. | **PASS** | qa-reports/pr-15/screenshots/TC-13-after-logout-login.png; qa-reports/pr-15/logs/TC-13.log |
| TC-14 | negative | separate sessions never swap labels | 1. Create a demo session and a user1 session. 2. Request /welcome with each cookie. | Each response shows only its own account (demo and user1 respectively); the labels are never swapped or merged. | The demo cookie rendered only "Logged in as: demo" and the user1 cookie rendered only "Logged in as: user1". | **PASS** | qa-reports/pr-15/logs/TC-14.log |
| TC-15 | edge | case-variant username is rejected | 1. Submit User1 / user1 on /login. | Login is rejected (/login?error=1); no label with a case-variant username is displayed. | User1 / user1 was rejected with 302 to /login?error=1; no session or case-variant label was rendered. | **PASS** | qa-reports/pr-15/logs/TC-15.log |
| TC-16 | edge | padded username is rejected | 1. Submit " user1 " / user1 on /login. | Current server behaviour is rejection (/login?error=1); the dashboard never shows a padded or trimmed variant of the label. Trimming is Needs BA decision (G-6). | " user1 " / user1 was rejected with 302 to /login?error=1; no padded or trimmed label was rendered. Current behaviour matches the scripted expectation; trimming remains gap G-6. | **PASS** | qa-reports/pr-15/logs/TC-16.log |
| TC-17 | edge | root redirect leads to the labeled dashboard | 1. Log in as demo. 2. Request GET /. 3. Follow the redirect. | 302 to /welcome, and the destination page shows "Logged in as: demo" (single canonical dashboard). | GET / returned 302 to /welcome; the destination dashboard returned 200 with "Logged in as: demo". | **PASS** | qa-reports/pr-15/logs/TC-17.log |
| TC-18 | edge | repeated requests and refresh keep exactly one label | 1. Log in as user1. 2. Request /welcome three times, including one full page refresh. | Every response is 200 and contains exactly one "Logged in as: user1" label; repeated requests do not duplicate or drop the label. | Three page loads (two HTTP requests plus one browser full refresh) each returned 200 with exactly one "Logged in as: user1" label. | **PASS** | qa-reports/pr-15/screenshots/TC-18-user1-dashboard-refresh.png; qa-reports/pr-15/logs/TC-18.log |
| TC-19 | edge | label markup is escaped and fully rendered | 1. Log in as demo. 2. Request /welcome. 3. Inspect the raw HTML around the label. | The username is emitted as escaped text (no unescaped <, >, &, ", ' from user data) and no {{...}} placeholder is left unrendered. | Raw HTML contains <p class="logged-in" id="logged-in-as">Logged in as: demo</p> with no unresolved {{...}} placeholders. The demo username contains no HTML-special characters. | **PASS** | qa-reports/pr-15/logs/TC-19.log |
| TC-20 | edge | trailing slash and non-GET /welcome return 404 | 1. Log in as demo. 2. Request GET /welcome/. 3. Request POST /welcome. | Current behaviour is 404 Not found for both. Trailing-slash and non-GET handling is unspecified — Needs BA decision (G-7). | GET /welcome/ and POST /welcome both returned 404 Not found, matching the scripted current behaviour. Trailing-slash and non-GET handling remains gap G-7. | **PASS** | qa-reports/pr-15/logs/TC-20.log |
| TC-21 | edge | two browsers keep independent labels | 1. Log in as demo in browser A and user1 in browser B. 2. Open /welcome in both. 3. Log out of A. | Browser A shows "Logged in as: demo", browser B shows "Logged in as: user1"; logging out of A does not change B's label. | Browser A showed "Logged in as: demo" and browser B showed "Logged in as: user1". Logging out of A redirected A to /login while B kept "Logged in as: user1". | **PASS** | qa-reports/pr-15/screenshots/TC-21-browser-a-demo.png; qa-reports/pr-15/screenshots/TC-21-browser-b-user1.png; qa-reports/pr-15/screenshots/TC-21-browser-a-after-logout.png; qa-reports/pr-15/screenshots/TC-21-browser-b-after-a-logout.png |
| TC-22 | edge | 320px viewport keeps the label usable | 1. Log in as user1. 2. Open /welcome at 320px width. 3. Inspect the card layout. | The username label wraps inside the card without horizontal overflow or clipped text; the report links and log-out control stay usable. | At 320px the label stayed inside the card, the page had no horizontal overflow, and all 3 links/buttons were visible and usable. | **PASS** | qa-reports/pr-15/screenshots/TC-22-user1-320px.png; qa-reports/pr-15/logs/TC-22.log |
| TC-23 | edge | denied report keeps the label and leaks nothing | 1. Log in as user1. 2. Open /welcome?report=report-b. | The page still shows "Logged in as: user1" together with Access denied, and leaks no report title, client name, owner, or status. | The denied page showed "Logged in as: user1" and "Access denied" with no report title, client name, owner, or status. | **PASS** | qa-reports/pr-15/screenshots/TC-23-user1-report-b-access-denied.png; qa-reports/pr-15/logs/TC-23.log |
| TC-24 | edge | report links and logout still work for demo | 1. Log in as demo and open /welcome. 2. Use the report links. 3. Use the log-out control. | Both report links and /logout still work after the label change: report pages render and logout returns 302 to /login. | From the demo dashboard, the report-a link rendered Client A Q1 Report, the report-b link rendered Client B Q1 Report, and the logout link returned to /login with no label. | **PASS** | qa-reports/pr-15/screenshots/TC-24-demo-report-a.png; qa-reports/pr-15/screenshots/TC-24-demo-report-b.png; qa-reports/pr-15/screenshots/TC-24-after-logout-login.png; qa-reports/pr-15/logs/TC-24.log |

## Raw execution logs

- [`logs/cases-summary.log`](logs/cases-summary.log) — one-line PASS/FAIL record for all 24 cases.
- [`logs/ui-execution.log`](logs/ui-execution.log) — console output from the execution harness.
- [`logs/results.json`](logs/results.json) — machine-readable results with raw evidence.
- [`logs/server.log`](logs/server.log) — `npm start` output and denial log lines.
- [`logs/server-denial-log.log`](logs/server-denial-log.log) — denial line proving AC-4 logging for the US-001 regression path.
- [`logs/environment.log`](logs/environment.log) — execution environment and commit metadata.

Per-case raw logs:

- [`logs/TC-01.log`](logs/TC-01.log)
- [`logs/TC-02.log`](logs/TC-02.log)
- [`logs/TC-03.log`](logs/TC-03.log)
- [`logs/TC-04.log`](logs/TC-04.log)
- [`logs/TC-05.log`](logs/TC-05.log)
- [`logs/TC-06.log`](logs/TC-06.log)
- [`logs/TC-07.log`](logs/TC-07.log)
- [`logs/TC-08.log`](logs/TC-08.log)
- [`logs/TC-09.log`](logs/TC-09.log)
- [`logs/TC-10.log`](logs/TC-10.log)
- [`logs/TC-11.log`](logs/TC-11.log)
- [`logs/TC-12.log`](logs/TC-12.log)
- [`logs/TC-13.log`](logs/TC-13.log)
- [`logs/TC-14.log`](logs/TC-14.log)
- [`logs/TC-15.log`](logs/TC-15.log)
- [`logs/TC-16.log`](logs/TC-16.log)
- [`logs/TC-17.log`](logs/TC-17.log)
- [`logs/TC-18.log`](logs/TC-18.log)
- [`logs/TC-19.log`](logs/TC-19.log)
- [`logs/TC-20.log`](logs/TC-20.log)
- [`logs/TC-21.log`](logs/TC-21.log)
- [`logs/TC-22.log`](logs/TC-22.log)
- [`logs/TC-23.log`](logs/TC-23.log)
- [`logs/TC-24.log`](logs/TC-24.log)

### Harness console output

```text
TC-01 PASS - demo login shows the exact logged-in label
TC-02 PASS - user1 login shows the exact logged-in label
TC-03 PASS - demo dashboard has a fully rendered label
TC-04 PASS - user1 label does not contain demo
TC-05 PASS - dashboard keeps role, report links, and logout
TC-06 PASS - unauthenticated /welcome redirects to login
TC-07 PASS - label is server-rendered with JavaScript disabled
TC-08 PASS - no cookie produces no label
TC-09 PASS - forged session cookie is rejected
TC-10 PASS - query string cannot override the username
TC-11 PASS - wrong password is rejected without a label
TC-12 PASS - unknown account is rejected
TC-13 PASS - logout removes the label for the old cookie
TC-14 PASS - separate sessions never swap labels
TC-15 PASS - case-variant username is rejected
TC-16 PASS - padded username is rejected
TC-17 PASS - root redirect leads to the labeled dashboard
TC-18 PASS - repeated requests and refresh keep exactly one label
TC-19 PASS - label markup is escaped and fully rendered
TC-20 PASS - trailing slash and non-GET /welcome return 404
TC-21 PASS - two browsers keep independent labels
TC-22 PASS - 320px viewport keeps the label usable
TC-23 PASS - denied report keeps the label and leaks nothing
TC-24 PASS - report links and logout still work for demo
US-003 QA execution summary
Executed: 24
Passed: 24
Failed: 0
Pass rate: 100.0%

TC-01	positive	PASS	demo login shows the exact logged-in label
TC-02	positive	PASS	user1 login shows the exact logged-in label
TC-03	positive	PASS	demo dashboard has a fully rendered label
TC-04	positive	PASS	user1 label does not contain demo
TC-05	positive	PASS	dashboard keeps role, report links, and logout
TC-06	positive	PASS	unauthenticated /welcome redirects to login
TC-07	positive	PASS	label is server-rendered with JavaScript disabled
TC-08	negative	PASS	no cookie produces no label
TC-09	negative	PASS	forged session cookie is rejected
TC-10	negative	PASS	query string cannot override the username
TC-11	negative	PASS	wrong password is rejected without a label
TC-12	negative	PASS	unknown account is rejected
TC-13	negative	PASS	logout removes the label for the old cookie
TC-14	negative	PASS	separate sessions never swap labels
TC-15	edge	PASS	case-variant username is rejected
TC-16	edge	PASS	padded username is rejected
TC-17	edge	PASS	root redirect leads to the labeled dashboard
TC-18	edge	PASS	repeated requests and refresh keep exactly one label
TC-19	edge	PASS	label markup is escaped and fully rendered
TC-20	edge	PASS	trailing slash and non-GET /welcome return 404
TC-21	edge	PASS	two browsers keep independent labels
TC-22	edge	PASS	320px viewport keeps the label usable
TC-23	edge	PASS	denied report keeps the label and leaks nothing
TC-24	edge	PASS	report links and logout still work for demo
```

### Server denial log

```text
US-003 server denial log (final execution run)
Format: <ISO timestamp> DENIED user=<username> path=<requested path>
2026-12-15T23:20:24.256Z DENIED user=user1 path=/welcome?report=report-b
```

## Screenshots

### TC-01: Login page before submitting demo / demo.

![TC-01: Login page before submitting demo / demo.](screenshots/TC-01-login-page.png)

File: [`screenshots/TC-01-login-page.png`](screenshots/TC-01-login-page.png)
### TC-01 / AC-1: demo dashboard shows "Logged in as: demo".

![TC-01 / AC-1: demo dashboard shows "Logged in as: demo".](screenshots/TC-01-demo-dashboard.png)

File: [`screenshots/TC-01-demo-dashboard.png`](screenshots/TC-01-demo-dashboard.png)
### TC-02 / AC-2: user1 dashboard shows "Logged in as: user1".

![TC-02 / AC-2: user1 dashboard shows "Logged in as: user1".](screenshots/TC-02-user1-dashboard.png)

File: [`screenshots/TC-02-user1-dashboard.png`](screenshots/TC-02-user1-dashboard.png)
### TC-06 / AC-3: unauthenticated /welcome redirects to the login form.

![TC-06 / AC-3: unauthenticated /welcome redirects to the login form.](screenshots/TC-06-unauthenticated-redirect-login.png)

File: [`screenshots/TC-06-unauthenticated-redirect-login.png`](screenshots/TC-06-unauthenticated-redirect-login.png)
### TC-07: label is server-rendered with JavaScript disabled.

![TC-07: label is server-rendered with JavaScript disabled.](screenshots/TC-07-user1-dashboard-js-disabled.png)

File: [`screenshots/TC-07-user1-dashboard-js-disabled.png`](screenshots/TC-07-user1-dashboard-js-disabled.png)
### TC-13: logout removes the dashboard and returns to /login.

![TC-13: logout removes the dashboard and returns to /login.](screenshots/TC-13-after-logout-login.png)

File: [`screenshots/TC-13-after-logout-login.png`](screenshots/TC-13-after-logout-login.png)
### TC-18: a full browser refresh keeps exactly one user1 label.

![TC-18: a full browser refresh keeps exactly one user1 label.](screenshots/TC-18-user1-dashboard-refresh.png)

File: [`screenshots/TC-18-user1-dashboard-refresh.png`](screenshots/TC-18-user1-dashboard-refresh.png)
### TC-21: browser A is logged in as demo.

![TC-21: browser A is logged in as demo.](screenshots/TC-21-browser-a-demo.png)

File: [`screenshots/TC-21-browser-a-demo.png`](screenshots/TC-21-browser-a-demo.png)
### TC-21: browser B is logged in as user1 at the same time.

![TC-21: browser B is logged in as user1 at the same time.](screenshots/TC-21-browser-b-user1.png)

File: [`screenshots/TC-21-browser-b-user1.png`](screenshots/TC-21-browser-b-user1.png)
### TC-21: browser A after logout, redirected to /login.

![TC-21: browser A after logout, redirected to /login.](screenshots/TC-21-browser-a-after-logout.png)

File: [`screenshots/TC-21-browser-a-after-logout.png`](screenshots/TC-21-browser-a-after-logout.png)
### TC-21: browser B keeps its user1 label after A logs out.

![TC-21: browser B keeps its user1 label after A logs out.](screenshots/TC-21-browser-b-after-a-logout.png)

File: [`screenshots/TC-21-browser-b-after-a-logout.png`](screenshots/TC-21-browser-b-after-a-logout.png)
### TC-22: 320px viewport with no overflow and usable controls.

![TC-22: 320px viewport with no overflow and usable controls.](screenshots/TC-22-user1-320px.png)

File: [`screenshots/TC-22-user1-320px.png`](screenshots/TC-22-user1-320px.png)
### TC-23 / US-001 regression: user1 denied report-b, label retained, no report details.

![TC-23 / US-001 regression: user1 denied report-b, label retained, no report details.](screenshots/TC-23-user1-report-b-access-denied.png)

File: [`screenshots/TC-23-user1-report-b-access-denied.png`](screenshots/TC-23-user1-report-b-access-denied.png)
### TC-24: demo opens report-a from the dashboard.

![TC-24: demo opens report-a from the dashboard.](screenshots/TC-24-demo-report-a.png)

File: [`screenshots/TC-24-demo-report-a.png`](screenshots/TC-24-demo-report-a.png)
### TC-24: demo opens report-b from the dashboard.

![TC-24: demo opens report-b from the dashboard.](screenshots/TC-24-demo-report-b.png)

File: [`screenshots/TC-24-demo-report-b.png`](screenshots/TC-24-demo-report-b.png)
### TC-24: demo logs out and returns to /login.

![TC-24: demo logs out and returns to /login.](screenshots/TC-24-after-logout-login.png)

File: [`screenshots/TC-24-after-logout-login.png`](screenshots/TC-24-after-logout-login.png)
## Notes and non-blocking observations

1. **G-6 — username whitespace trimming:** `" user1 "` / `user1` is rejected with `302 /login?error=1`, which matches the scripted current-behaviour expectation for TC-16. Whether the login form should trim whitespace remains a BA decision.
2. **G-7 — trailing slash and non-GET `/welcome`:** `GET /welcome/` and `POST /welcome` return `404 Not found`, matching the scripted current-behaviour expectation for TC-20. Whether these routes are in scope remains a BA decision.
3. **TC-19 escaping scope:** the demo account name contains no HTML-special characters, so the escaping assertion verifies the rendered label markup and the absence of unresolved template tokens. Server-side `escapeHtml` remains the relevant control for user data with special characters.
4. **Evidence capture:** UI screenshots were captured with headless Chromium through the Chrome DevTools Protocol at 1280×900, except TC-22 at 320×800. HTTP status/header/body evidence was captured with `fetch` using manual redirect handling.

## Sign-off

- QA execution: **complete**
- Test cases executed: **24 / 24**
- Failures: **0**
- Release recommendation: **READY FOR MERGE**
