# QA Report — ClearShield P&C Insurance Portal

**Project:** `insurance-portal` (React + Vite, in-memory state, no backend)
**Test framework:** Vitest + React Testing Library
**Test file:** `src/__tests__/insurance_portal.test.jsx`
**Date:** 2026-07-17

---

## 1. App startup

- `npm run dev` starts successfully.
- **Local URL:** http://localhost:5173/
- `npm run build` produces a production bundle with no errors.
- `npm run lint` (oxlint) passes (2 non-blocking `react-refresh` warnings on `AppContext.jsx`).

> **Environment note:** Vite 7 / Vitest 3 / jsdom 27 require **Node 20.19+ or 22**.
> An `.nvmrc` pinning Node 22 and an `engines` field are included. Run `nvm use`
> before `npm install` / `npm run test`. The Vite 8 (rolldown) toolchain that the
> current `create-vite` template installs by default has a broken native binding
> on this platform, so the project is pinned to the stable Vite 7 line.

---

## 2. Pages and routes

| Route | Portal | Page | Purpose |
|-------|--------|------|---------|
| `/` | — | Redirect | Redirects to `/login` |
| `/login` | — | `Login` | Portal selection + one-click login |
| `/customer/dashboard` | Customer | `Dashboard` | Stat cards, quick actions, recent policies/claims |
| `/customer/quote` | Customer | `NewQuote` | 3-step quote wizard with real-time validation |
| `/customer/policies` | Customer | `MyPolicies` | Policy cards + filter tabs (All/Active/Quotes/Cancelled) |
| `/customer/policies/:id` | Customer | `PolicyDetail` | Full policy info + file-claim form + claims history |
| `/customer/claims` | Customer | `MyClaims` | Expandable claims table + filter (All/Open/Closed) |
| `/agent/dashboard` | Agent | `Dashboard` | 4 metric cards, recent activity feed, quick actions |
| `/agent/policies` | Agent | `AllPolicies` | Data table + bind modal + customer/ID search |
| `/agent/claims` | Agent | `ClaimsQueue` | Prioritized claim cards with status-based actions |
| `*` | — | Redirect | Unknown routes redirect to `/login` |

Route protection is enforced by `Layout` (role guard): unauthenticated users are
redirected to `/login`; a customer visiting an `/agent/*` route is redirected to
the customer dashboard, and vice versa.

---

## 3. Business logic verified (`AppContext.jsx`)

| Function | Rules enforced |
|----------|----------------|
| `createQuote` | coverage `> 0` and `<= $5,000,000`; deductible `< coverage`; premium `> 0` and `>= state minimum` (TX $500, CA $600, NY $700, FL $550, default $500); expiry after effective; generates `POL-{Date.now()}`; status `QUOTE`. |
| `fileClaim` | policy exists **and belongs to user**; status must be `ACTIVE`; loss date within policy period; claim amount `<= coverage`; description `>= 10` chars; payout `= amount − deductible`; generates `CLM-{Date.now()}`; status `FNOL`. |
| `updatePolicyStatus` | agent role required; allowed transitions only (`QUOTE→ACTIVE/CANCELLED`, `ACTIVE→CANCELLED`; `CANCELLED` terminal). |
| `updateClaimStatus` | agent role required; allowed transitions only (`FNOL→UNDER_REVIEW`, `UNDER_REVIEW→APPROVED/REJECTED`, `APPROVED→CLOSED`; `REJECTED`/`CLOSED` terminal). |

---

## 4. Test results

**30 / 30 passing.**

| Scenario group | Tests | Result |
|----------------|-------|--------|
| Authentication & access control | 5 | ✅ |
| Quote creation & validation | 5 | ✅ |
| Policy binding (agent) | 4 | ✅ |
| Claim filing (customer) | 5 | ✅ |
| Claim review (agent) | 5 | ✅ |
| Data isolation | 4 | ✅ |
| Financial formatting | 2 | ✅ |

Coverage highlights:
- Customer vs. agent portal rendering and cross-portal redirect.
- Premium-below-minimum, coverage-over-$5M, and deductible-≥-coverage rejections.
- New quote created in `QUOTE` status and shown in My Policies (full UI flow).
- Agent bind flow via confirmation modal (full UI flow).
- Claim rejections for inactive policy, over-coverage amount, out-of-period loss
  date, and short description; success returns `FNOL` + correct payout.
- Claim state machine transitions; customers blocked from status changes.
- Alice cannot see Bob's policies (data + UI); agent sees all.
- Currency rendered as `$` with two decimals; payout = amount − deductible.

---

## 5. Findings

- No functional defects found; all documented business rules behave as specified.
- The default `create-vite` template ships bleeding-edge Vite 8 (rolldown) and
  `oxlint`, both of which failed to install their native bindings on this box
  (npm optional-dependency bug, npm/cli#4828). Resolved by pinning Vite 7 and by
  doing a clean `npm install` (removing `node_modules` + `package-lock.json`).
- No `xfail`/skipped tests were needed — no bugs required a backend to fix.

---

## 6. How to run

```bash
nvm use            # Node 22 (see .nvmrc)
npm install
npm run dev        # http://localhost:5173/
npm run test       # 30 tests
npm run lint
npm run build
```

### Demo logins (no password)
- **Alice Johnson** (customer, C001)
- **Bob Smith** (customer, C002)
- **Sarah Williams** (agent, A001)
