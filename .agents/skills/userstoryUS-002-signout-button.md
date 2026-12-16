# US-002: Update Logout Button Text to Sign Out

Status: Approved for implementation

As a logged-in user of the login demo, I want the logout button on the dashboard to be labeled "Sign Out" instead of "Logout" so that the authentication wording is consistent across the application.

## Frontend UI Requirements (`public/`)
- Update the existing logout button text on the authenticated dashboard from `"Logout"` to `"Sign Out"`.
- Clicking the `"Sign Out"` button must end the user session and return the user to the login screen.
- Keep all existing login, role-based access (`user1` and `demo`), and report viewing functionality unchanged.

## Acceptance Criteria
1. After logging in as `user1` / `user1`, the dashboard displays a button labeled `"Sign Out"`.
2. The old `"Logout"` label is no longer displayed on the dashboard.
3. Clicking `"Sign Out"` logs the user out and displays the login form again.
4. All existing automated unit tests (`npm test`) continue to pass.
