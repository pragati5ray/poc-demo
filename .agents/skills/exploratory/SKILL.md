.agents/skills/exploratory/SKILL.md
---
name: exploratory
description: Run the application and test it beyond the unit tests against the user story. Use after unit tests pass, to report bugs with steps to reproduce, without editing repository files.
---

After the scripted cases have run, read their report in `test-results/cases.md`
and explore the changed behavior by running the app, including additional
negative and edge scenarios. Use only demo data. Write
`test-results/exploration.json` with this shape:

```json
{
  "status": "pass",
  "summary": "What was explored",
  "observations": [
    { "action": "What was done", "result": "What happened", "evidence": "Command, output, or screenshot reference" }
  ]
}
```

Set status to `fail` or `blocked` when appropriate; never invent evidence.
Report missing capabilities and unresolved issues as blocked. Do not modify the
scripted results, approve the PR, or change labels. A human must review the
combined report before adding `exploratory-passed`.
