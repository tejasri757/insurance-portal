# QA Report — ClearShield Insurance Portal

## Executive Summary
The portal's core customer and agent workflows behave correctly, but claim intake shipped without financial or temporal validation, which allowed over-limit and out-of-period claims. Both are now fixed; one form-structure gap remains open.

## Test Results
| Suite | Tests | Passed | Failed |
|-------|-------|--------|--------|
| Part A (domain-specified) | 10 | 8 | 2 |
| Part B (autonomous) | 2 | 2 | 0 |

## Critical Bugs Fixed
- Claim amount above the policy coverage limit was accepted (POL-001, coverage $100,000, accepted $100,001 with payout $99,001) → `PolicyDetail` now derives `amountError` when `amount > policy.coverage`, renders it inline and blocks submit → prevents paying out more than the insured limit.
- Loss date outside the policy period was accepted (loss 2026-07-16 on a policy effective 2026-07-17) → `PolicyDetail` now derives `lossDateError` when the loss date falls outside `effective`–`expiry`, renders it inline and blocks submit → prevents claims for losses that occurred while no coverage was in force.

## Bugs Requiring Human Review
- Part A tests 6 and 7 still fail: they expect the premium field and its state-minimum error on the first screen of `/customer/quote`, but the mandated 3-step form puts premium on step 2 and validates on "Next". Fixing this means collapsing the multi-step form into one page — a design decision, not a bug fix, so it is left for you to decide.

## Production Readiness Verdict
NO — claim validation is now sound, but the quote form's step structure conflicts with the specified validation behaviour and the route guard checks only that a user is logged in, not their role.
