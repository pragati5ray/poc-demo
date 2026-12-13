---
name: qa-review
description: Review an approved PR story and prepare traceable positive, negative, and edge test cases without implementing it.
---

Read the story changed in the PR and its acceptance criteria. For each story,
write `test-cases/<story-id>.json` using the format documented in README.md.
Give every case a stable, unique ID and a criterion, title, steps, expected
result, and category: positive, negative, or edge. Cover each approved
acceptance criterion and identify cases for all three categories. Do not
invent requirements or assert that all possible cases have been found.
List ambiguities and missing criteria as numbered gaps in `.openhands-report.md`.
Do not guess answers, change application code, or add or remove labels. If no
criteria exist, report the blocker instead of inventing test cases. The report
is posted to the PR by the workflow.
