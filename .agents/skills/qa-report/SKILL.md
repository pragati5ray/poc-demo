name: qa-report
description: Execute all formal QA test cases in test-cases/ against http://localhost:3000 after exploratory sign-off (explore-passed), capture UI screenshots, and commit the Final QA Test Report to qa-reports/.


Skill: Final QA Test Case Execution & Evidence Report


Purpose

Execute every scripted QA test case in test-cases/<story-id>.md against the running application (http://localhost:3000), capture UI screenshots and execution logs, commit qa-reports/pr-<PR_NUMBER>/qa-test-report.md to the PR branch, and post the final release recommendation on the Pull Request.

Trigger & Prerequisites

• Trigger Label: explore-passed
• Prerequisites Check: Verify that test-cases/<story-id>.md exists on the PR branch.

Step-by-Step Execution Instructions


Step 1: Locate QA Test Cases & Start Live Application

1. Read AGENTS.md, the user story (userstory/<story-id>.md or PR description), and the complete test suite in test-cases/<story-id>.md.
2. Start the application server (npm start at http://localhost:3000) in the background and verify it responds cleanly.
3. Do not run npm test or unit test suites (server.test.js, rbac.test.js) during this stage—unit tests and stability checks are already completed during Exploratory testing.

Step 2: Execute Every Scripted QA Test Case & Capture Evidence

1. Execute every Positive, Negative, Edge, and Regression test case in test-cases/<story-id>.md (TC-01, TC-02, ...) against http://localhost:3000 using demo accounts only (demo / demo and user1 / user1).
2. Record the exact HTTP request/response or browser action performed for each test case.
3. Capture UI screenshots for key acceptance criteria and denied-access states in qa-reports/pr-<PR_NUMBER>/screenshots/.
4. Assign a clear PASS or FAIL status to each individual test case based on Expected vs. Actual results.
5. Stop the background npm start server cleanly once execution finishes.

Step 3: Commit Permanent Report & Post Final PR Comment

1. Create qa-reports/pr-<PR_NUMBER>/qa-test-report.md containing:
	• Execution Metadata: PR number, branch name, commit SHA, date/time, and overall status (PASSED or FAILED).
	• Summary Metrics: Total QA test cases executed, Passed count, Failed count, Pass rate (%).
	• Detailed Test Execution Matrix: Test ID | Category | Test Scenario | Steps Executed | Expected Result | Actual Result | Status (PASS/FAIL) | Evidence Reference.
	• Raw Execution Logs & Screenshots: Full execution outputs and links to captured screenshots in qa-reports/pr-<PR_NUMBER>/screenshots/.
2. Stage, commit, and push only qa-reports/pr-<PR_NUMBER>/ to the current PR branch with commit message: docs(qa): add final QA test execution report and evidence for PR #<PR_NUMBER>.
3. Post an executive-ready Final QA Test Report comment on the Pull Request with:
	• Overall Verdict: ✅ ALL TESTS PASSED — READY FOR MERGE or ❌ TESTS FAILED — DO NOT MERGE
	• Test Case Execution Table and inline screenshot links (https://githubusercontent.com<PR_BRANCH>/qa-reports/pr-<PR_NUMBER>/screenshots/<filename>)
4. Do not modify server.js, public/, or test-cases/, do not add or remove PR labels (qa-passed and explore-passed must remain intact), and do not merge the PR.
