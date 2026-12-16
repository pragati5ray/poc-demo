# ISSUE-016 test cases — Application Version Footer on Login and Welcome Pages

Story: `.issues/issue-16.md` (issue #16, PR #17, branch `issue-16`)
Design stage: `qa-review` — static design only. **No case in this file has been executed.**
Execution belongs to the `ready-for-dev` / `ready-for-explore` / `explore-passed` stages.

| Field | Value |
| --- | --- |
| Story ID | ISSUE-016 (no `US-XXX` identifier assigned; see G-8) |
| Requirement source | `.issues/issue-16.md` and the PR #17 title/description |
| Story statement | "Add Application Version Footer on Login and Welcome Pages" |
| Acceptance criteria in story | **None.** The issue body repeats the title (G-1) |
| Derived criteria used below | AC-1 footer on `/login`; AC-2 footer on `/welcome`; AC-3 footer shows the declared application version |
| Cases | 28 (10 positive, 8 negative, 10 edge) |

## Derived criteria and regression references

The issue contains no acceptance criteria, so the criteria below are QA-derived from the story title only. They are **pending BA confirmation** (G-1) and must not be treated as invented requirements.

| Ref | Derived statement |
| --- | --- |
| AC-1 | An application version footer is visible on the login page (`GET /login`). |
| AC-2 | The same application version footer is visible on the welcome dashboard (`GET /welcome`) for an authenticated user. |
| AC-3 | The footer displays the application version declared by the app (`package.json` → `version`, currently `1.0.0`), with no placeholder left unrendered. |
| REG-1 | `demo` / `demo` (role `admin`) can still log in and use the dashboard and both reports. |
| REG-2 | `user1` / `user1` (role `client-a`) can still log in, see role `client-a`, and open Client A. |
| REG-3 | `user1` still gets identical `404` / `{"error":"Access denied"}` for `report-b` and `report-x`, and `401` for unauthenticated report requests. |
| REG-4 | A denied UI report request still shows `Access denied` with zero report details. |
| REG-5 | Denied attempts are still logged with timestamp, username, and requested path. |

## Prerequisites and test data

| Item | Value |
| --- | --- |
| Runtime | Node.js 18 or newer, no build step, `npm start`, default `http://localhost:3000` |
| Admin account | `demo` / `demo` (role `admin`) |
| Client account | `user1` / `user1` (role `client-a`) |
| Version source | `package.json` → `"version": "1.0.0"` |
| Session model | In-memory `sid` cookie, `HttpOnly; Path=/; SameSite=Lax` |
| Sample reports (regression) | `report-a` = Client A Q1 Report (Alice, Final); `report-b` = Client B Q1 Report (Bob, Confidential) |
| Routes in scope | `GET /login`, `GET /` (redirect), `POST /login`, `GET /welcome`, `GET /logout` |
| Routes used for scope checks | `GET /api/reports/:id`, `GET /api/reports/:id/download`, unknown paths |
| Browser prerequisites | JavaScript-disabled profile for TC-06; 320 px viewport for TC-21 |
| Existing suites that must stay green | `server.test.js`, `rbac.test.js` (`npm test`) |

Static baseline: neither `public/login.html` nor `public/welcome.html` contains a version footer today, and `server.js` does not pass a version value into `renderPage`. The expected results below describe the post-implementation state.

## Positive cases

| ID | Precondition | Steps | Expected result | Acceptance criterion |
| --- | --- | --- | --- | --- |
| TC-01 | App running, no active session | 1. Request `GET /login`. 2. Inspect the rendered page. | `200` HTML response that contains a visible footer with the application version `1.0.0`. Exact label wording is pending G-2/G-3. | AC-1 |
| TC-02 | App running, no active session | 1. Log in as `user1` / `user1`. 2. Inspect `/welcome`. | `200` response; the dashboard shows a visible footer with the same version `1.0.0` shown on `/login`. | AC-2 |
| TC-03 | App running, no active session | 1. Log in as `demo` / `demo`. 2. Inspect `/welcome`. | `200` response; the dashboard shows the version footer, and `Welcome, demo!`, role `admin`, both report links, and the log-out control are still present. | AC-2, REG-1 |
| TC-04 | App running | 1. Read `version` from `package.json`. 2. Compare it with the footer text on `/login` and `/welcome`. | Both pages display exactly the declared version (`1.0.0`), not a placeholder, a stale value, or a different number. | AC-3 |
| TC-05 | Logged in as `user1` | 1. Follow the log-out control to `/logout`. 2. Follow the redirect to `/login`. 3. Inspect the page. | The login page returned after logout contains the version footer; the session cookie is cleared and no dashboard content is rendered. | AC-1, REG-2 |
| TC-06 | App running, JavaScript disabled in the browser | 1. Open `/login` and inspect the page. 2. Log in as `user1`, open `/welcome`, and inspect the page. | The footer is present in the server-rendered HTML on both pages without any client-side script. | AC-1, AC-2 |
| TC-07 | App running, no active session | 1. Submit `demo` / `wrong-password`. 2. Land on `/login?error=1`. | The login error message is still shown and the version footer is visible; no session is issued. | AC-1 |
| TC-08 | Logged in as `demo` | 1. Request `/welcome`. 2. Count footer occurrences in the HTML and in the visible page. | Exactly one version footer is rendered; it is not duplicated by the template, the report section, or a script. | AC-2 |
| TC-09 | App running | 1. Request `/login` while anonymous. 2. Log in as `user1`. 3. Request `/welcome`. 4. Compare the footer text. | Both pages show the same version string; the footer does not change between anonymous and authenticated views. | AC-3 |
| TC-10 | App running, no active session | 1. Log in as `demo`. 2. Open `/welcome?report=report-a`. 3. Open `/welcome?report=report-b`. | The footer is present on both dashboards, and the Client A and Client B report content (admin) still renders as before. | AC-2, REG-1 |

## Negative cases

| ID | Precondition | Steps | Expected result | Acceptance criterion |
| --- | --- | --- | --- | --- |
| TC-11 | App running | 1. Request `/login` and `/welcome` (as `user1`). 2. Search the HTML for `{{version}}`, `{{...}}`, raw `<script>` from the footer, and unescaped markup. | No template placeholder remains; the footer is rendered as escaped text/static markup and cannot be used to inject HTML. | AC-3 |
| TC-12 | Logged in as `user1` | 1. Request `GET /api/reports/report-a`. 2. Inspect the response body and `Content-Type`. | `200` with `application/json`; the response contains report data only and no footer markup or version string. | AC-1, AC-2 (scope) |
| TC-13 | Logged in as `demo` | 1. Request `GET /api/reports/report-b/download`. 2. Inspect headers and body. | `200` with `Content-Disposition: attachment; filename="report-b.json"` and a JSON body; no footer markup is injected into the download. | AC-2 (scope) |
| TC-14 | App running | 1. Request an unknown path such as `/does-not-exist`. | The response stays `404 Not found` as today and does not render the footer. Whether unknown pages should carry the footer is pending G-5. | AC-1, AC-2 (scope) |
| TC-15 | Logged in as `user1` | 1. Inspect the footer text on `/welcome` and the HTML source. 2. Check for sensitive values. | The footer reveals only the application version: no password, session id, cookie value, filesystem path, environment variable, Node.js version, or stack trace. | AC-3 |
| TC-16 | App running, no active session | 1. Submit an unknown account (`demo2` / `demo2`). 2. Inspect the redirect and page. | Login is rejected with `302` to `/login?error=1`, no `sid` cookie is issued, and the footer does not replace or hide the error message. | AC-1 |
| TC-17 | No session | 1. Request `/welcome` without a cookie. 2. Request `/api/reports/report-a` without a cookie. | `/welcome` still returns `302` to `/login`; the API still returns `401` `{"error":"Unauthorized"}`. The footer must not introduce an authentication bypass. | REG-3 |
| TC-18 | Logged in as `user1` | 1. Request `/welcome?version=9.9.9` and `/login?version=9.9.9` (anonymous). 2. Inspect the footer. | The footer still shows the application version `1.0.0`; query-string input cannot override the displayed version. | AC-3 |

## Edge cases

| ID | Precondition | Steps | Expected result | Acceptance criterion |
| --- | --- | --- | --- | --- |
| TC-19 | Logged in as `user1` | 1. Open `/welcome?report=report-a`. 2. Inspect the whole page. | The footer is visible together with the Client A report (title, owner `Alice`, status `Final`, summary) and the log-out control; no layout overlap. | AC-2, REG-2 |
| TC-20 | Logged in as `user1` | 1. Open `/welcome?report=report-b`. 2. Inspect the whole page. | The footer is visible and the page shows `Access denied`; it still leaks no report title, client name, owner, status, or summary. | AC-2, REG-4 |
| TC-21 | Logged in as `user1`, viewport 320 px wide | 1. Open `/login` and `/welcome` at the narrowest supported width. 2. Inspect the footer. | The footer wraps inside the page without horizontal scrolling, clipping, or overlap with the card, report links, or log-out control. | AC-1, AC-2 |
| TC-22 | Logged in as `demo` | 1. Open `/welcome` and inspect DOM order. 2. Navigate with the keyboard from the first control to the end of the page. | The footer is placed after the main content, does not cover interactive controls, and does not create an unexpected tab stop (unless the BA requires a footer link — G-4). | AC-2 |
| TC-23 | App running | 1. Request `/login` three times and `/welcome` three times (authenticated). 2. Count footer occurrences each time. | Every response is `200` and contains exactly one footer with the same version; refreshes neither duplicate nor drop it. | AC-1, AC-2 |
| TC-24 | No session, then logged in as `user1` | 1. Request `GET /` anonymously and follow the redirect. 2. Log in and request `GET /` again. | Anonymous `/` redirects to `/login` with the footer; authenticated `/` redirects to `/welcome` with the footer. | AC-1, AC-2 |
| TC-25 | App running | 1. Request `GET /login/` and `GET /welcome/` (trailing slash). | Current behaviour is `404 Not found`. Whether these paths must carry the footer is unspecified — **Needs BA decision** (G-5). | AC-1 (scope) |
| TC-26 | Version value changes (for example `1.0.0-beta.1+build.5`) | 1. Set the declared version in `package.json`. 2. Load `/login` and `/welcome`. | The footer shows the new value verbatim and remains readable. Whether pre-release/build metadata must be shown is **Needs BA decision** (G-7). | AC-3 |
| TC-27 | Sessions active in two browsers | 1. Log in as `demo` in browser A and `user1` in browser B. 2. Open `/welcome` in both. | Each dashboard shows the same version footer but only its own username/role; no session data crosses between the pages. | AC-2, REG-1, REG-2 |
| TC-28 | Logged in as `user1` | 1. Request `/api/reports/report-b`. 2. Request `/api/reports/report-x`. 3. Inspect the server log. | Both return the identical `404` / `{"error":"Access denied"}`, and each denial is logged with timestamp, `user=user1`, and the requested path; the footer change must not alter this. | REG-3, REG-5 |

## Traceability matrix

| Criterion | Covered by |
| --- | --- |
| AC-1 (footer on login) | TC-01, TC-05, TC-06, TC-07, TC-09, TC-12, TC-14, TC-16, TC-21, TC-23, TC-24, TC-25 |
| AC-2 (footer on welcome) | TC-02, TC-03, TC-06, TC-08, TC-10, TC-13, TC-19, TC-20, TC-21, TC-22, TC-23, TC-24, TC-27 |
| AC-3 (declared version, no placeholder) | TC-04, TC-09, TC-11, TC-15, TC-18, TC-26 |
| REG-1 (`demo` regression) | TC-03, TC-10, TC-27 |
| REG-2 (`user1` regression) | TC-02, TC-05, TC-19, TC-27 |
| REG-3 (RBAC/401 parity) | TC-17, TC-28 |
| REG-4 (no detail leakage) | TC-20 |
| REG-5 (denial logging) | TC-28 |

## Requirement gaps (non-blocking)

| ID | Gap / question for BA | Impacted area |
| --- | --- | --- |
| G-1 | Issue #16 has no acceptance criteria; the body repeats the title. What exactly must be delivered, and which criteria are authoritative? | Whole story / testability |
| G-2 | What is the version source: `package.json` `version`, a build constant, or a hardcoded string? Must it update automatically on a version bump? | `package.json`, `server.js`, templates |
| G-3 | What is the exact footer wording and format (`Version 1.0.0`, `v1.0.0`, `poc-demo v1.0.0`, with or without a year/copyright)? | `public/login.html`, `public/welcome.html` |
| G-4 | Must the footer contain a link (release notes, repository) or text only? Any accessibility requirement (semantic `<footer>`, contrast, landmark, focus behaviour)? | Frontend markup / a11y |
| G-5 | Is the footer scoped to `/login` and `/welcome` only, or also required on `/login?error=1`, `/`, unknown `404` pages, `/login/`, and `/welcome/`? | `server.js` routing, templates |
| G-6 | Should both pages share one identical footer partial/markup, or may the login and welcome footers differ? | Templates / maintainability |
| G-7 | Which version value is expected for this PR, and must pre-release/build metadata (`1.0.0-beta.1+build.5`) be displayed verbatim? | AC-3 |
| G-8 | No `US-XXX` identifier or `userstory/<id>.md` file exists; the story lives only in `.issues/issue-16.md` and embeds `Closes #16`. Is `ISSUE-016` the accepted story ID for downstream stages? | Requirements traceability / pipeline |
| G-9 | Is a fixed/positioned footer required, or normal document flow below the card? The story says nothing about placement or responsive behaviour. | `public/styles.css` |
| G-10 | Must the version footer stay out of JSON/API and download responses, and must it avoid disclosing environment details beyond the version? | `server.js` response scoping / security |
