.agents/skills/qa-review/SKILL.md
---
name: qa-review
description: Review a user story before coding. Use to write positive, negative and edge test cases and to find requirement gaps, without editing repository files.
---

# QA review

## Steps
1. Read the user story changed in this PR, including its scenario and acceptance criteria. Read AGENTS.md and related files for context.
2. Analyse it: who the users and roles are, what they may and may not do, inputs, expected results and error handling.
3. Find gaps: anything missing, unclear, contradictory or untestable. Do not guess the answer.
4. Write positive, negative and edge test cases.

## Rules
- Do not write code or edit repository files other than report.md.
- Base expected results on the story. If the story does not say, mark it "Needs BA decision".
- For access control, check that a denial reveals nothing about the protected item.

## Report format (write to report.md)

### Summary
Two or three lines, ending with: Ready for coding, or Gaps to resolve.

### Requirement gaps
| ID | Gap | Question for BA | Blocks coding? |

### Test cases
Separate tables for Positive, Negative and Edge:
| ID | Precondition | Steps | Expected result | Acceptance criterion |

Write `test-cases/<story-id>.json` using the format documented in README.md.
Give every case a stable, unique ID, a criterion, title, steps, expected
result, and category: positive, negative, or edge. Cover each acceptance
criterion, including proposed ones still awaiting approval, and identify cases
for all three categories. Do not invent requirements or claim that all
possible cases have been found.

Write a short summary and numbered gaps (ambiguities and missing criteria)
to `report.md`. Do not guess answers, change application code, or add or
remove labels. If no criteria exist, report the blocker instead of inventing
test cases. The workflow posts the report to the PR.