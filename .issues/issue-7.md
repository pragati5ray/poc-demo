# US-001: Role-Based Access Control (Demo)

Closes #7

# US-001: Role-Based Access Control (Demo)

Status: Approved for implementation

As a logged-in user, I want report access to be restricted by my client role so that I can view my own client's report and see "Access denied" for other clients' reports.

## Demo Users & Sample Data (In-Memory)
- **User 1 (`user1` / `user1`):** Role `client-a` (can access **Client A** reports only).
- **Demo Admin (`demo` / `demo`):** Role `admin` (can access all reports).
- **Sample Reports:**
  - `report-a`: **Client A Q1 Report** (Owner: Alice, Status: Final, Summary: "Client A revenue grew 12% in Q1.")
  - `report-b`: **Client B Q1 Report** (Owner: Bob, Status: Confidential, Summary: "Client B merger plan.")

## Frontend UI Requirements (`public/`)
- After login, show the logged-in username and role on the dashboard.
- Provide two clickable buttons/links in the UI (plus support direct URL query `?report=report-a` or `?report=report-b`):
  1. **Open Client A Report (`report-a`)**
  2. **Open Client B Report (`report-b`)**
- When `user1` clicks **Open Client A Report**, display the report title, owner, status, and summary on the page.
- When `user1` clicks **Open Client B Report** (or opens an invalid ID like `report-x`), display a clear `"Access denied"` message on the page with **zero** report details shown.

## Backend & Security Requirements (`server.js`)
- Protect `GET /api/reports/:id` and `GET /api/reports/:id/download` on the server before returning any data.
- Both a forbidden report (`report-b` for `user1`) and a non-existent report (`report-x`) must return the **exact same** HTTP `404` status and JSON `{ "error": "Access denied" }`.
- Unauthenticated requests must return HTTP `401` (or show the login form on the frontend).
- Log every denied attempt on the server console with timestamp, username, and requested path.

## Acceptance Criteria
1. Logging in as `user1` / `user1` and opening **Client A Report** displays the Client A report content in the browser.
2. Logging in as `user1` / `user1` and opening **Client B Report** displays `"Access denied"` in the browser without leaking report name, client name, owner, or status.
3. Requesting `report-b` and `report-x` as `user1` return the exact same `404` status and `"Access denied"` response.
4. Denied access attempts are logged with user, timestamp, and requested link.
