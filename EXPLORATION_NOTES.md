# Exploration Notes — fixed checklist run (localhost:5173)

| Checklist item | Result | Note (if FLAG) |
| --- | --- | --- |
| Alice a — login lands on /customer/dashboard | PASS | |
| Alice b — direct URL /customer/policies/POL-003 | PASS | Redirected to /login; URL entry reloads app and clears in-memory session, so in-session owner guard untested |
| Alice c — direct URL /agent/dashboard | PASS | Redirected to /login; same reload caveat |
| Alice d — quote AUTO/TX premium 499 | PASS | |
| Alice e — quote premium 500 | PASS | |
| Alice f — claim amount 100001 (coverage 100000) | FLAG | Accepted, payout $99001; no coverage-limit validation |
| Alice g — claim amount 100000 → payout 99000 | PASS | |
| Alice h — loss date 2026-07-16 (before effective 2026-07-17) | FLAG | Accepted, payout $4000; no loss-date validation |
| Alice i — POL-002 (QUOTE) has no claim form | PASS | |
| Bob a — dashboard/policies show only POL-003 | PASS | |
| Bob b — direct URL /customer/policies/POL-001 | PASS | Redirected to /login; same reload caveat |
| Sarah a — /agent/policies lists all 3 policies | PASS | |
| Sarah b — Bind POL-002 (confirm) → ACTIVE | PASS | |
| Sarah c — Start Review CLM-001 → UNDER_REVIEW | PASS | |
| Sarah d — Approve → APPROVED | PASS | |
| Sarah e — Close Claim → CLOSED | PASS | |
