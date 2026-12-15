name: qa-review
description: Review a BA-authored user story before coding. Verify testability, identify gaps, impacted areas, and prerequisites, and always generate positive, negative, and edge test cases in Markdown without blocking or executing tests.


QA Review & Test Case Design


Steps

1. Read the user story changed in this PR (userstory/<story-id>.md, .agents/skills/userstory/<story-id>.md, or the PR description), including its scenario and acceptance criteria. Read AGENTS.md and related codebase files (server.js, public/, server.test.js, rbac.test.js) for context.
2. Analyse the story: users and roles, allowed vs. restricted actions, inputs, expected results, error handling, impacted modules, and test prerequisites/data.
3. Find gaps: anything missing, unclear, contradictory, or untestable.
4. Design positive, negative, and edge test cases covering every acceptance criterion (plus regression checks for existing demo accounts demo / demo and user1 / user1).
5. Save the test cases to test-cases/<story-id>.md on the PR branch.
6. Post the structured QA Review report directly as a comment on the Pull Request.

Rules

• Do NOT execute tests or start the application: Do not run npm test, npm start, standalone scripts, or headless browsers during qa-review. Test execution belongs strictly to later stages (ready-for-dev, ready-for-explore, explore-passed).
• Only create or update files under test-cases/<story-id>.md. Do not write .json manifests, .openhands-report.md, or modify application code (server.js, public/).
• Do not invent requirements or guess answers. If the story does not specify expected behavior, mark it "Needs BA decision".
• Give every test case a stable, unique ID (TC-01, TC-02, ...), category (Positive, Negative, or Edge), precondition, steps, expected result, and mapped acceptance criterion (AC-X).
• For access control, verify that a denial reveals nothing about the protected item.
• Do not add or remove PR labels (qa-passed is added by a human reviewer after reviewing your output).
• If there are no acceptance criteria, report that as a blocker instead of writing test cases.

PR Comment & Report Format



Summary

Two or three lines summarizing scope, testability verdict (Testable or Not Testable — Clarification Needed), and coverage, ending with: Ready for coding (pending human qa-passed label) or Gaps to resolve.

Testability, Impacted Areas & Prerequisites

• Testability Assessment: State whether the story and acceptance criteria are clear, observable, and testable (Testable / Partially Testable / Untestable) with brief reasoning.
• Impacted Files/Modules: List backend routes, frontend views, and existing test suites affected.
• Prerequisites & Test Data: List required demo accounts, roles, and initial state needed for testing.

Requirement Gaps


ID	Gap	Question for BA	Blocks coding?


Test Cases (test-cases/<story-id>.md)

Separate tables for Positive, Negative, and Edge cases:

ID	Precondition	Steps	Expected result	Acceptance criterion
