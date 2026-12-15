# ISSUE-010 — Logout after successful login (QA test cases)

Source: GitHub issue #10 "Click on logout button after login successfully" and PR #11.
The issue contains no acceptance criteria, so the criteria below are QA-derived from the
title and the current application behaviour. They need BA confirmation.

| Criterion | Statement |
| --- | --- |
| DAC-1 | After a successful login, the dashboard shows a logout control. |
| DAC-2 | Using that control ends the session and shows the login form. |
| DAC-3 | A logged-out session cannot access the dashboard or the report APIs. |
| DAC-4 | Logout works for both demo accounts and does not end other sessions. |

Executable cases: [ISSUE-010.json](ISSUE-010.json) (27 cases: 16 positive, 3 negative, 8 edge).

| Category | IDs |
| --- | --- |
| Positive | ISSUE-010-001 … 008, 101 … 107, 110 |
| Negative | ISSUE-010-009 … 011 |
| Edge | ISSUE-010-012 … 017, 108, 109 |

Execution evidence: [qa-reports/pr-11/qa-test-report.md](../qa-reports/pr-11/qa-test-report.md).

## Requirement gaps

See the full table in [.openhands-report.md](../.openhands-report.md). The blocking gaps are:

1. Issue #10 has no acceptance criteria.
2. PR #11 changes only `.issues/issue-10.md`; it contains no application change, so it does not implement the issue it closes.
3. `.issues/issue-10.md` is not a `requirements/US-*` or `test-cases/US-*` path, so the story-cases workflow cannot discover a story for this PR.
