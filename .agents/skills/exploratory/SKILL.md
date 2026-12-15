name: exploratory
description: Run the live application at http://localhost:3000 and perform browser-based exploratory testing against the user story and test cases after unit tests pass (ready-for-explore).


Skill: Exploratory Testing & UI Verification


Purpose

Start the live demo application (http://localhost:3000), verify all acceptance criteria and test cases in a real browser/HTTP environment, explore additional negative and edge scenarios beyond unit tests, capture UI screenshots, and post exploratory findings on the Pull Request.

Trigger & Prerequisites

• Trigger Label: ready-for-explore
• Prerequisites Check: Verify that npm test passes and that the user story (userstory/US-XXX.md) and test cases (test-cases/US-XXX.md) exist on the PR branch.

Step-by-Step Execution Instructions


Step 1: Start the Application & Review Context

1. Read AGENTS.md, the approved user story (userstory/US-XXX.md), and the test suite (test-cases/US-XXX.md).
2. Run npm test to confirm baseline unit and RBAC tests pass.
3. Start the server in the background (npm start) and verify http://localhost:3000 is reachable.

Step 2: Execute Exploratory Browser & API Checks

1. Test all positive, negative, and edge scenarios listed in test-cases/US-XXX.md against the running app (http://localhost:3000) using demo accounts only (demo / demo and user1 / user1).
2. Perform unscripted exploratory checks around the changed behavior:
	• Direct URL navigation without logging in (verify redirect to /login or HTTP 401)
	• Unauthorized role actions (verify user1 receives "Access denied" / HTTP 403 for restricted resources)
	• Page refresh, back-button behavior, invalid inputs, and logout/sign-out session cleanup
3. Capture clear UI screenshots of key screens and verification states in qa-reports/pr-<PR_NUMBER>/screenshots/ (if headless browser/Playwright is available; otherwise capture exact HTTP response headers/bodies and note environment limits explicitly).

Step 3: Document Findings & Post PR Comment

1. Stop the background npm start server cleanly.
2. Save exploratory observations and any captured screenshots under qa-reports/pr-<PR_NUMBER>/ (do not modify application source files in server.js, public/, or test-cases/).
3. Commit any captured evidence in qa-reports/pr-<PR_NUMBER>/ to the PR branch and push.
4. Post a structured Exploratory Testing Report comment on the Pull Request containing:
	• Overall Verdict: PASS, FAIL (with reproduction steps for any bug found), or BLOCKED
	• Scenarios Explored (action, actual result, and screenshot/output evidence)
	• Regression Status for existing login and RBAC flows
5. Do not approve the PR or add explore-passed yourself—a human reviewer will review your findings and apply explore-passed (keeping qa-passed attached) to trigger the final QA Test Report.
