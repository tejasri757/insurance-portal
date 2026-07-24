# Test Results (`npm run test`)

- Totals: 12 tests — 8 passed, 4 failed (Part A: 6 passed / 4 failed; Part B: 2 passed as `test.fails` bug markers).
- Fails A2, A5: real app bugs (no coverage-limit check, no loss-date check) — the two EXPLORATION_NOTES FLAGs; not fixed this session.
- Fails A6, A7: premium field lives on step 2 of the 3-step quote form and validation fires on "Next", so the specified single-shot flow cannot reach it.
- Selector-only adjustments: labels are not associated with inputs (role/attribute queries used), duplicate UNDER_REVIEW badges disambiguated, `renderApp` renders `<App />` since it already contains BrowserRouter + AppProvider, and `setupTests.js` bridges `pushState` → `popstate` so router navigation applies.
