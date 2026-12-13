---
name: exploratory
description: Exploratorily test a PR by running the app and reporting evidence for a human reviewer.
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
