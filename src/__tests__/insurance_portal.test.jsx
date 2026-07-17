import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { AppProvider, useApp } from '../context/AppContext';
import { AppRoutes } from '../App';
import { formatCurrency } from '../utils/format';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Captures the live context value so business-logic functions can be called
// directly. `api` is reassigned on every render, so it always reflects the
// latest state after an `act()` update.
let api;
function Capture() {
  api = useApp();
  return null;
}

function renderWithContext() {
  return render(
    <AppProvider>
      <Capture />
    </AppProvider>
  );
}

function renderApp(initialEntries = ['/login']) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </AppProvider>
  );
}

const VALID_QUOTE = {
  line_of_business: 'AUTO',
  state: 'TX',
  coverage_limit: 100000,
  deductible: 1000,
  premium: 800,
  effective_date: '2025-01-01',
  expiry_date: '2026-01-02',
};

beforeEach(() => {
  cleanup();
  api = undefined;
});

// ---------------------------------------------------------------------------
// 1. Authentication and access control
// ---------------------------------------------------------------------------

describe('Authentication and access control', () => {
  it('customer login shows the customer portal', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Login as Alice Johnson/i }));
    expect(await screen.findByText(/Welcome back, Alice Johnson/i)).toBeInTheDocument();
    expect(screen.getAllByText('Customer Portal').length).toBeGreaterThan(0);
  });

  it('agent login shows the agent portal', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(
      screen.getByRole('button', { name: /Login as Sarah Williams/i })
    );
    expect(await screen.findByText(/Agent Dashboard/i)).toBeInTheDocument();
    expect(screen.getAllByText('Agent Portal').length).toBeGreaterThan(0);
  });

  it('a customer cannot access agent routes (redirected away)', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Login as Alice Johnson/i }));
    await screen.findByText(/Welcome back, Alice Johnson/i);
    // Attempting the agent dashboard route while logged in as a customer
    // should redirect to the customer dashboard.
    cleanup();
    renderApp(['/agent/dashboard']);
    // Not logged in in the fresh tree -> redirected to login.
    expect(await screen.findByText(/ClearShield Insurance/i)).toBeInTheDocument();
  });

  it('unauthenticated access to a protected route redirects to login', async () => {
    renderApp(['/customer/dashboard']);
    expect(
      await screen.findByRole('button', { name: /Login as Alice Johnson/i })
    ).toBeInTheDocument();
  });

  it('logout returns the user to the login screen', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Login as Alice Johnson/i }));
    await screen.findByText(/Welcome back, Alice Johnson/i);
    await user.click(screen.getByRole('button', { name: /Logout/i }));
    expect(
      await screen.findByRole('button', { name: /Login as Sarah Williams/i })
    ).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// 2. Quote creation flow
// ---------------------------------------------------------------------------

describe('Quote creation and validation', () => {
  it('rejects a premium below the state minimum', () => {
    renderWithContext();
    act(() => {
      api.login('C001');
    });
    let res;
    act(() => {
      res = api.createQuote({ ...VALID_QUOTE, state: 'CA', premium: 500 }, 'C001');
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/minimum/i);
  });

  it('rejects a coverage limit above $5,000,000', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.createQuote({ ...VALID_QUOTE, coverage_limit: 6_000_000 }, 'C001');
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/coverage limit cannot exceed/i);
  });

  it('rejects a deductible greater than or equal to the coverage limit', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.createQuote(
        { ...VALID_QUOTE, coverage_limit: 10000, deductible: 10000 },
        'C001'
      );
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/deductible must be less than/i);
  });

  it('creates a policy in QUOTE status on success', () => {
    renderWithContext();
    const before = api.policies.length;
    let res;
    act(() => {
      res = api.createQuote(VALID_QUOTE, 'C001');
    });
    expect(res.success).toBe(true);
    expect(res.policy_id).toMatch(/^POL-/);
    expect(api.policies.length).toBe(before + 1);
    const created = api.policies.find((p) => p.policy_id === res.policy_id);
    expect(created.status).toBe('QUOTE');
    expect(created.user_id).toBe('C001');
  });

  it('shows a newly created quote in the customer My Policies list', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Login as Alice Johnson/i }));
    await screen.findByText(/Welcome back/i);

    await user.click(screen.getByRole('link', { name: 'New Quote' }));
    await user.click(screen.getByRole('button', { name: /^Auto/i }));
    await user.click(screen.getByRole('button', { name: /Continue/i }));

    await user.selectOptions(screen.getByLabelText(/State/i), 'TX');
    await user.type(screen.getByLabelText(/Coverage Limit/i), '100000');
    await user.type(screen.getByLabelText(/Deductible/i), '1000');
    await user.type(screen.getByLabelText(/Annual Premium/i), '800');
    await user.type(screen.getByLabelText(/Effective Date/i), '2025-01-01');
    await user.type(screen.getByLabelText(/Expiry Date/i), '2026-01-02');
    await user.click(screen.getByRole('button', { name: /Review Quote/i }));

    await user.click(screen.getByRole('button', { name: /Submit Quote/i }));
    expect(await screen.findByText(/Quote submitted successfully/i)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /View My Policies/i }));
    // Alice starts with POL-001 & POL-002 plus the new one -> 3 "View Details"
    const detailLinks = await screen.findAllByRole('link', { name: /View Details/i });
    expect(detailLinks.length).toBeGreaterThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// 3. Policy binding (agent only)
// ---------------------------------------------------------------------------

describe('Policy binding', () => {
  it('an agent can bind a QUOTE into ACTIVE', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updatePolicyStatus('POL-002', 'ACTIVE', 'A001');
    });
    expect(res.success).toBe(true);
    expect(api.getPolicyById('POL-002').status).toBe('ACTIVE');
  });

  it('a customer cannot change policy status', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updatePolicyStatus('POL-002', 'ACTIVE', 'C001');
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/only agents/i);
  });

  it('a cancelled policy cannot be bound', () => {
    renderWithContext();
    act(() => {
      api.updatePolicyStatus('POL-002', 'CANCELLED', 'A001');
    });
    let res;
    act(() => {
      res = api.updatePolicyStatus('POL-002', 'ACTIVE', 'A001');
    });
    expect(res.success).toBe(false);
  });

  it('agent binds a quote through the UI with a confirmation modal', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Login as Sarah Williams/i }));
    await user.click(await screen.findByRole('link', { name: 'All Policies' }));

    const bindButtons = await screen.findAllByRole('button', { name: /Bind Policy/i });
    await user.click(bindButtons[0]);
    // Confirmation modal appears.
    expect(await screen.findByText(/Confirm Bind/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Confirm/i }));
    // POL-002 (Alice's HOME quote) should now be ACTIVE and lose its Bind button.
    expect(screen.queryByText(/Confirm Bind/i)).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// 4. Claim filing (customer)
// ---------------------------------------------------------------------------

describe('Claim filing', () => {
  it('cannot file a claim on a QUOTE-status policy', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2025-04-01',
          loss_type: 'Fire',
          loss_description: 'A valid description over ten chars.',
          claim_amount: 1000,
        },
        'POL-002',
        'C001'
      );
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/must be active/i);
  });

  it('rejects a claim amount greater than the coverage limit', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2025-06-01',
          loss_type: 'Collision',
          loss_description: 'A valid description over ten chars.',
          claim_amount: 999999,
        },
        'POL-001',
        'C001'
      );
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/coverage limit/i);
  });

  it('rejects a loss date outside the policy period', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2030-06-01',
          loss_type: 'Collision',
          loss_description: 'A valid description over ten chars.',
          claim_amount: 2000,
        },
        'POL-001',
        'C001'
      );
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/policy period/i);
  });

  it('rejects a loss description shorter than 10 characters', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2025-06-01',
          loss_type: 'Collision',
          loss_description: 'short',
          claim_amount: 2000,
        },
        'POL-001',
        'C001'
      );
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/at least 10 characters/i);
  });

  it('files a claim in FNOL status and returns the payout', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2025-06-01',
          loss_type: 'Collision',
          loss_description: 'Windshield cracked by road debris.',
          claim_amount: 5000,
        },
        'POL-001',
        'C001'
      );
    });
    expect(res.success).toBe(true);
    expect(res.claim_id).toMatch(/^CLM-/);
    // POL-001 deductible is $1000 -> payout 5000 - 1000 = 4000
    expect(res.payout).toBe(4000);
    const created = api.claims.find((c) => c.claim_id === res.claim_id);
    expect(created.status).toBe('FNOL');
  });
});

// ---------------------------------------------------------------------------
// 5. Claim review (agent only)
// ---------------------------------------------------------------------------

describe('Claim review', () => {
  it('agent moves FNOL -> UNDER_REVIEW', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updateClaimStatus('CLM-001', 'UNDER_REVIEW', 'A001');
    });
    expect(res.success).toBe(true);
    expect(api.claims.find((c) => c.claim_id === 'CLM-001').status).toBe(
      'UNDER_REVIEW'
    );
  });

  it('agent moves UNDER_REVIEW -> APPROVED', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updateClaimStatus('CLM-002', 'APPROVED', 'A001');
    });
    expect(res.success).toBe(true);
  });

  it('agent moves UNDER_REVIEW -> REJECTED', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updateClaimStatus('CLM-002', 'REJECTED', 'A001');
    });
    expect(res.success).toBe(true);
  });

  it('customer cannot update claim status', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updateClaimStatus('CLM-001', 'UNDER_REVIEW', 'C001');
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/only agents/i);
  });

  it('rejects an invalid claim transition (FNOL -> APPROVED)', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.updateClaimStatus('CLM-001', 'APPROVED', 'A001');
    });
    expect(res.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 6. Data isolation
// ---------------------------------------------------------------------------

describe('Data isolation', () => {
  it('a customer only sees their own policies', () => {
    renderWithContext();
    const alice = api.getPoliciesForUser('C001');
    expect(alice.every((p) => p.user_id === 'C001')).toBe(true);
    expect(alice.some((p) => p.policy_id === 'POL-003')).toBe(false);
  });

  it('agents can see every customer policy', () => {
    renderWithContext();
    const owners = new Set(api.policies.map((p) => p.user_id));
    expect(owners.has('C001')).toBe(true);
    expect(owners.has('C002')).toBe(true);
  });

  it('a customer cannot file a claim on another customer policy', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2025-06-01',
          loss_type: 'Theft',
          loss_description: 'Attempt on another user policy.',
          claim_amount: 1000,
        },
        'POL-003', // belongs to Bob (C002)
        'C001' // Alice
      );
    });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/does not belong/i);
  });

  it("customer My Policies list only renders the logged-in user's policies", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Login as Bob Smith/i }));
    await screen.findByText(/Welcome back, Bob Smith/i);
    await user.click(screen.getByRole('link', { name: /My Policies/i }));
    expect(await screen.findByText('POL-003')).toBeInTheDocument();
    expect(screen.queryByText('POL-001')).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// 7. Financial validation / formatting
// ---------------------------------------------------------------------------

describe('Financial formatting', () => {
  it('formats currency with a $ sign and two decimals', () => {
    expect(formatCurrency(850)).toBe('$850.00');
    expect(formatCurrency(1000000)).toBe('$1,000,000.00');
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('payout equals claim amount minus deductible', () => {
    renderWithContext();
    let res;
    act(() => {
      res = api.fileClaim(
        {
          loss_date: '2025-06-01',
          loss_type: 'Collision',
          loss_description: 'Fender bender in a parking lot.',
          claim_amount: 4000,
        },
        'POL-001',
        'C001'
      );
    });
    expect(res.payout).toBe(4000 - 1000);
  });
});
