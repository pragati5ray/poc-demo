# Project guidance

This is a Node.js login and role-based access control (RBAC) demo, not a production authentication service. Keep changes focused on the approved user story; do not invent requirements.
• Use Node.js 18 or newer. There are no runtime dependencies or build step.
• Start the app with npm start; the default URL is http://localhost:3000.
• Run npm test for the automated unit and RBAC tests (server.test.js and rbac.test.js).
• Demo accounts (in-memory sessions): demo / demo (admin role) and user1 / user1 (client-a role).
• Never use production credentials or data. Report blocked checks explicitly.
• Follow the relevant skill in .agents/skills/ for the current PR stage (qa-review, coding, exploratory), and store test cases in test-cases/ and execution evidence in qa-reports/.
