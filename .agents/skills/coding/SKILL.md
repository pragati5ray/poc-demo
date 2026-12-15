name: coding
description: Implement an approved user story in server.js and public/, add automated unit tests, run npm test, commit and push changes, and remove the ready-for-dev label.


Skill: Implementation & Unit Testing


Purpose

Implement the approved user story in the application codebase (server.js and public/), add automated unit/integration tests covering every acceptance criterion, push commits to the PR branch, and remove ready-for-dev.

Trigger & Prerequisites

• Trigger Label: ready-for-dev
• Prerequisites Check: Verify that the user story (userstory/<story-id>.md, .agents/skills/userstory/<story-id>.md, or the PR description) is present and test-cases/<story-id>.md exists on the PR branch.
• If requirements are missing: Make no code changes, post a blocker comment on the Pull Request explaining what is missing, and stop.

Step-by-Step Execution Instructions


Step 1: Read Context & Specifications

1. Read AGENTS.md and inspect the existing codebase (server.js, public/, server.test.js, rbac.test.js).
2. Read the approved user story (US-XXX), the generated Markdown test cases in test-cases/<story-id>.md, and any BA/QA comments on the Pull Request.

Step 2: Implement Approved Changes

1. Implement only the specified behavior in server.js (backend routes, role checks, in-memory state) and public/ (HTML/CSS/JS frontend UI).
2. Keep changes minimal, clean, and strictly aligned with Node.js 18+ (no external runtime dependencies or build steps).
3. Do not invent unspecified features or decide unresolved product questions.
4. Use demo data only (demo / demo and user1 / user1).

Step 3: Add & Run Automated Unit Tests

1. Add focused automated tests in server.test.js or a dedicated <feature>.test.js file covering all acceptance criteria, positive flows, negative/unauthorized cases, and edge cases from test-cases/<story-id>.md.
2. Do not create test-cases/scripts/<case-id>.js or .openhands-report.md.
3. Run npm test and verify all new and existing unit tests pass with exit code 0.
4. Briefly verify the server (npm start) boots cleanly on http://localhost:3000 without errors, then stop it.

Step 4: Commit, Push & Update PR

1. Commit all implementation and unit test changes to the PR branch and push.
2. Post a concise implementation summary comment on the Pull Request listing:
	• Modified/added files
	• Acceptance criteria implemented (AC-1 through AC-N)
	• npm test execution summary
3. Remove the ready-for-dev label from the Pull Request so exploratory testing (ready-for-explore) can proceed. Keep qa-passed attached.
