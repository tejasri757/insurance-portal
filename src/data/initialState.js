export const initialPolicies = [
  { id:'POL-001', owner:'C001', type:'AUTO',
    state:'TX', status:'ACTIVE', premium:850,
    coverage:100000, deductible:1000,
    effective:'2026-07-17', expiry:'2027-07-17' },
  { id:'POL-002', owner:'C001', type:'HOME',
    state:'TX', status:'QUOTE', premium:1200,
    coverage:250000, deductible:2500,
    effective:'2026-07-17', expiry:'2027-07-17' },
  { id:'POL-003', owner:'C002', type:'AUTO',
    state:'CA', status:'ACTIVE', premium:920,
    coverage:150000, deductible:1500,
    effective:'2026-07-17', expiry:'2027-07-17' }
];

export const initialClaims = [
  { id:'CLM-001', policyId:'POL-001', status:'FNOL',
    amount:8500, deductible:1000,
    payout: Math.max(0, 8500-1000),
    lossDate:'2026-07-15',
    description:'Rear-end collision at intersection' },
  { id:'CLM-002', policyId:'POL-003', status:'UNDER_REVIEW',
    amount:12000, deductible:1500,
    payout: Math.max(0, 12000-1500),
    lossDate:'2026-07-10',
    description:'Water damage to vehicle interior' }
];

export const users = [
  { id:'C001', name:'Alice Johnson', role:'customer' },
  { id:'C002', name:'Bob Smith', role:'customer' },
  { id:'A001', name:'Sarah Williams', role:'agent' }
];

export const stateMins = {
  TX:{AUTO:500}, CA:{AUTO:600}, NY:{AUTO:700}, FL:{AUTO:550}
};
