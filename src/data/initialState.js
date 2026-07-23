// Pre-seeded application data for the ClearShield P&C insurance portal.
// All data lives in memory (React state) — there is no backend.

export const USERS = [
  { id: 'C001', name: 'Alice Johnson', role: 'customer' },
  { id: 'C002', name: 'Bob Smith', role: 'customer' },
  { id: 'A001', name: 'Sarah Williams', role: 'agent' },
];

export const LINES_OF_BUSINESS = ['AUTO', 'HOME', 'COMMERCIAL', 'WORKERS_COMP'];

export const STATES = ['TX', 'CA', 'NY', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];

export const LOSS_TYPES = [
  'Collision',
  'Fire',
  'Theft',
  'Water Damage',
  'Liability',
  'Other',
];

// State minimum annual premiums (used for quote validation).
export const STATE_MIN_PREMIUM = {
  TX: 500,
  CA: 600,
  NY: 700,
  FL: 550,
};
export const DEFAULT_MIN_PREMIUM = 500;

export const MAX_COVERAGE_LIMIT = 5_000_000;

export const POLICY_STATUSES = ['QUOTE', 'ACTIVE', 'CANCELLED'];
export const CLAIM_STATUSES = [
  'FNOL',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'CLOSED',
];

const initialPolicies = [
  {
    policy_id: 'POL-001',
    user_id: 'C001',
    customer_name: 'Alice Johnson',
    line_of_business: 'AUTO',
    state: 'TX',
    status: 'ACTIVE',
    coverage_limit: 100000,
    deductible: 1000,
    premium: 850,
    effective_date: '2026-07-17',
    expiry_date: '2027-07-17',
  },
  {
    policy_id: 'POL-002',
    user_id: 'C001',
    customer_name: 'Alice Johnson',
    line_of_business: 'HOME',
    state: 'TX',
    status: 'QUOTE',
    coverage_limit: 250000,
    deductible: 2500,
    premium: 1200,
    effective_date: '2025-03-01',
    expiry_date: '2026-03-01',
  },
  {
    policy_id: 'POL-003',
    user_id: 'C002',
    customer_name: 'Bob Smith',
    line_of_business: 'AUTO',
    state: 'CA',
    status: 'ACTIVE',
    coverage_limit: 150000,
    deductible: 1500,
    premium: 920,
    effective_date: '2025-02-01',
    expiry_date: '2026-02-01',
  },
];

const initialClaims = [
  {
    claim_id: 'CLM-001',
    policy_id: 'POL-001',
    user_id: 'C001',
    customer_name: 'Alice Johnson',
    loss_date: '2026-08-15',
    loss_type: 'Collision',
    loss_description: 'Rear-ended at a stop light causing bumper damage.',
    claim_amount: 8500,
    deductible: 1000,
    payout: 7500,
    status: 'FNOL',
  },
  {
    claim_id: 'CLM-002',
    policy_id: 'POL-003',
    user_id: 'C002',
    customer_name: 'Bob Smith',
    loss_date: '2025-05-02',
    loss_type: 'Theft',
    loss_description: 'Vehicle broken into and stereo system stolen overnight.',
    claim_amount: 12000,
    deductible: 1500,
    payout: 10500,
    status: 'UNDER_REVIEW',
  },
];

const initialActivity = [
  { id: 'ACT-1', message: 'Claim CLM-002 moved to UNDER_REVIEW', timestamp: '2025-05-03T09:00:00Z' },
  { id: 'ACT-2', message: 'Claim CLM-001 filed (FNOL) on POL-001', timestamp: '2026-08-15T14:20:00Z' },
  { id: 'ACT-3', message: 'Quote POL-002 created for Alice Johnson', timestamp: '2025-03-01T10:00:00Z' },
  { id: 'ACT-4', message: 'Policy POL-003 bound for Bob Smith', timestamp: '2025-02-01T11:30:00Z' },
  { id: 'ACT-5', message: 'Policy POL-001 bound for Alice Johnson', timestamp: '2026-07-17T08:15:00Z' },
];

export function getInitialState() {
  // Return deep clones so the seed data is never mutated between test runs.
  return {
    policies: initialPolicies.map((p) => ({ ...p })),
    claims: initialClaims.map((c) => ({ ...c })),
    activity: initialActivity.map((a) => ({ ...a })),
  };
}
