---
name: qa-guide
description: Project-specific QA guidelines
triggers:
  - /qa-changes
---
 
# QA Guidelines
 
## Environment Setup
 
- Install dependencies using npm install.
- Build using npm run build.
- Start the development server using npm run dev.
- The application runs on port 3000.
 
## Key Test Scenarios
 
- Verify the homepage loads.
- Verify navigation links work.
- Verify forms accept valid inputs.
- Verify invalid inputs display appropriate errors.
- Verify API endpoints return expected responses.
 
## Authentication
 
- Use dedicated test accounts.
- Never use production credentials.
 
## Known Limitations
 
- Do not perform real financial transactions.
- Do not modify production data.
- Skip integrations requiring unavailable credentials.