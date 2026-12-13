US-001: Role-based access control

Status: Draft - not approved for implementation.

As a user of the login demo, I want access to be governed by my role, so that I can use only the functionality I am authorized to access.

Scenario

User 1 works on Client A. User 1 types the link for a Client B report. The system checks her permissions, sees she has no Client B access, and says "denied" without revealing anything about that report.

Acceptance criteria

Proposed, pending BA approval. Do not treat this draft as an implementation specification.

Given User 1 has access to Client A only, when she opens a Client B report link, she sees "Access denied" and no report content.
The response reveals no report name, client name, period, status or owner.
A forbidden report and a non-existent report return the same status code and message.
The check runs on the server for every route to the report (page, API, download), before any report data is returned.
User 1 can still open a Client A report that her role permits.
User can open a report if role permits.
The denied attempt is logged with user, time and requested link.
Questions for the BA
What roles exist, and what permissions does each role have?
Which pages, endpoints, and operations require authorization?
How are roles assigned, stored, and changed for this demo?
What should happen for unauthenticated and unauthorized requests?
What should existing demo users be able to access?
Are there audit, session, or role-change requirements?
Are sample clients (A and B), one report for each, and User 1's assignment to Client A in scope for this demo?
Are sample clients (A and B), one report for each, and User 1's assignment to Client A in scope for this demo?