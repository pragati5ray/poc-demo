---
name: qa-guide
description: Project-specific QA guidelines
triggers:
  - /qa-changes
---
 
# QA Guidelines
 
## Environment Setup
 
- Install dependencies using npm install (the app has no runtime dependencies).
- There is no build step.
- Start the server using npm start.
- The application runs on port 3000 (http://localhost:3000).
- Run the automated tests using npm test.
 
## Key Test Scenarios
 
- Verify the login page loads at / and shows username and password fields.
- Log in with demo / demo and verify the browser lands on /welcome showing "Welcome, demo!".
- Log in with wrong credentials and verify "Invalid username or password." is shown on /login.
- Open /welcome without logging in and verify it redirects to /login.
- Click "Log out" on /welcome and verify it returns to /login and /welcome is no longer accessible.
- Verify page text and styling (e.g. font colour) render as expected on both pages.
 
## Authentication
 
- The only valid test account is username demo, password demo.
- Never use production credentials.
 
## Known Limitations
 
- Do not perform real financial transactions.
- Do not modify production data.
- Skip integrations requiring unavailable credentials.