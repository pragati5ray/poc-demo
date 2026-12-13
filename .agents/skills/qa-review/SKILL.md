---
name: qa-review
description: Review a user story before coding. Use to write positive, negative and edge test cases and to find requirement gaps.
---

# QA review

## Steps
1. Read the user story changed in this PR, including its scenario and acceptance criteria. Read AGENTS.md and related files for context.
2. Analyse it: users and roles, what they may and may not do, inputs, expected results and error handling.
3. Find gaps: anything missing, unclear, contradictory or untestable.
4. Write positive, negative and edge test cases. Cover every acceptance criterion, including proposed ones still awaiting approval.
5. Save the test cases to test-cases/<story-id>.json using the format in README.md.
6. Write the report to .openhands-report.md.

## Rules
- Only write .openhands-report.md and files under test-cases/. Do not change application code.
- Do not invent requirements or guess answers. If the story does not say, mark it "Needs BA decision".
- Give every test case a stable, unique ID, a criterion, title, steps, expected result and category (positive, negative or edge).
- Do not claim that all possible cases have been found.
- For access control, check that a denial reveals nothing about the protected item.
- Do not add or remove PR labels.
- If there are no acceptance criteria, report that as a blocker instead of writing test cases.

## Report format

### Summary
Two or three lines, ending with: Ready for coding, or Gaps to resolve.

### Requirement gaps
| ID | Gap | Question for BA | Blocks coding? |

### Test cases
Separate tables for Positive, Negative and Edge:
| ID | Precondition | Steps | Expected result | Acceptance criterion |
