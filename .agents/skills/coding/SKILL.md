.agents/skills/coding/SKILL.md
---
name: coding
description: Implement an approved user story and add unit tests for its acceptance criteria. Use only after QA gaps are resolved.
---

Read the approved story, JSON test-case manifest, and PR feedback. Implement
only specified behavior and add focused unit tests. For every manifest case,
create `test-cases/scripts/<case-id>.js`: a standalone Node.js script which
starts or connects to the demo app, exercises the case, asserts the expected
result, prints useful evidence, cleans up, and exits nonzero on failure.
Use demo data only. Do not decide unresolved product questions.
Run `npm test` and the case scripts and report changes, results, and blockers in
`.openhands-report.md`. Do not add or remove labels. If requirements or
approval are missing, make no implementation changes and report the blocker.
