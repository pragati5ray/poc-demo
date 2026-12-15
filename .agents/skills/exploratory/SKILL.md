name: exploratory
description: Run unit tests, verify application stability, and perform UI/UX exploratory checks at http://localhost:3000 without modifying repository files (ready-for-explore).


Skill: Unit Test Verification, Stability & UI Exploratory Testing


Purpose

Verify that automated unit tests pass, confirm the live application boots and runs stably on http://localhost:3000, perform UI layout and unscripted edge-case checks, post findings as a PR comment without modifying repository files, and remove ready-for-explore.

Trigger & Prerequisites

• Trigger Label: ready-for-explore
• Prerequisites Check: Verify that the user story (userstory/<story-id>.md, .agents/skills/userstory/<story-id>.md, or the PR description) and test-cases/<story-id>.md exist on the PR branch.

Step-by-Step Execution Instructions


Step 1: Run Unit Tests & Start Live Application

1. Read AGENTS.md, the approved user story, and test-cases/<story-id>.md for context.
2. Run npm test and record the unit and RBAC test results.
3. Start the server (npm start at http://localhost:3000) in the background and verify it responds cleanly without crashes or startup errors.

Step 2: Perform Stability & UI Exploratory Checks

1. Verify core UI rendering, layout, navigation, and changed user-story elements in a real browser/HTTP check using demo accounts only (demo / demo and user1 / user1).
2. Probe unscripted edge scenarios beyond test-cases/<story-id>.md:
	• Direct URL navigation without logging in (verify redirect to /login or HTTP 401)
	• Unauthorized role actions (verify user1 receives "Access denied" / HTTP 403 for restricted resources)
	• Page refresh, browser back-button behavior, invalid inputs, and session cleanup after logout/sign-out
3. Do not execute the full scripted test-cases/<story-id>.md matrix here (formal test execution and screenshot archiving belong strictly to explore-passed).

Step 3: Clean Up, Post PR Comment & Update Label

1. Stop the background npm start server cleanly.
2. Do not commit or push any files to the repository (do not create files in qa-reports/ or modify server.js, public/, or test-cases/).
3. Post a structured Exploratory & Stability Report comment on the Pull Request containing:
	• Overall Verdict: PASS, FAIL (with reproduction steps for any bug found), or BLOCKED
	• Unit Test Results (npm test): Summary of pass/fail output
	• App Stability & UI Checks: Observations across login, navigation, role access, and edge scenarios
4. Remove the ready-for-explore label when finished. Do not add explore-passed or merge the PR (leave explore-passed for human review).
