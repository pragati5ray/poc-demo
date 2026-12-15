# Show Logged-In Username on Welcome Dashboard

Closes #14

# US-003: Show Logged-In Username on Welcome Dashboard

As a logged-in user, I want to see my active username displayed clearly on the welcome dashboard so that I know which account (`demo` or `user1`) I am signed in with.

## Acceptance Criteria
1. Logging in as `demo` / `demo` displays `"Logged in as: demo"` on `/welcome`.
2. Logging in as `user1` / `user1` displays `"Logged in as: user1"` on `/welcome`.
3. Unauthenticated users visiting `/welcome` are still redirected to `/login`.
