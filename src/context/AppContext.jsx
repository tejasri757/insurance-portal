import { createContext, useContext, useMemo, useState } from 'react';
import {
  getInitialState,
  USERS,
  STATE_MIN_PREMIUM,
  DEFAULT_MIN_PREMIUM,
  MAX_COVERAGE_LIMIT,
} from '../data/initialState';

const AppContext = createContext(null);

// Allowed status transitions.
const POLICY_TRANSITIONS = {
  QUOTE: ['ACTIVE', 'CANCELLED'],
  ACTIVE: ['CANCELLED'],
  CANCELLED: [],
};

const CLAIM_TRANSITIONS = {
  FNOL: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED'],
  APPROVED: ['CLOSED'],
  REJECTED: [],
  CLOSED: [],
};

export function getStateMinPremium(state) {
  return STATE_MIN_PREMIUM[state] ?? DEFAULT_MIN_PREMIUM;
}

export function AppProvider({ children }) {
  const initial = getInitialState();
  const [policies, setPolicies] = useState(initial.policies);
  const [claims, setClaims] = useState(initial.claims);
  const [activity, setActivity] = useState(initial.activity);
  const [currentUser, setCurrentUser] = useState(null);

  function logActivity(message) {
    setActivity((prev) => [
      { id: `ACT-${Date.now()}`, message, timestamp: new Date().toISOString() },
      ...prev,
    ]);
  }

  function login(userId) {
    const user = USERS.find((u) => u.id === userId);
    if (user) setCurrentUser(user);
    return user ?? null;
  }

  function logout() {
    setCurrentUser(null);
  }

  function createQuote(policyData, userId) {
    const user = USERS.find((u) => u.id === userId);
    if (!user) return { success: false, error: 'User not found.' };

    const coverage = Number(policyData.coverage_limit);
    const deductible = Number(policyData.deductible);
    const premium = Number(policyData.premium);
    const state = policyData.state;

    if (!policyData.line_of_business) {
      return { success: false, error: 'Coverage type is required.' };
    }
    if (!state) {
      return { success: false, error: 'State is required.' };
    }
    if (!Number.isFinite(coverage) || coverage <= 0) {
      return { success: false, error: 'Coverage limit must be greater than 0.' };
    }
    if (coverage > MAX_COVERAGE_LIMIT) {
      return {
        success: false,
        error: `Coverage limit cannot exceed $${MAX_COVERAGE_LIMIT.toLocaleString()}.`,
      };
    }
    if (!Number.isFinite(deductible) || deductible < 0) {
      return { success: false, error: 'Deductible must be 0 or greater.' };
    }
    if (deductible >= coverage) {
      return {
        success: false,
        error: 'Deductible must be less than the coverage limit.',
      };
    }
    if (!Number.isFinite(premium) || premium <= 0) {
      return { success: false, error: 'Annual premium must be greater than 0.' };
    }
    const minPremium = getStateMinPremium(state);
    if (premium < minPremium) {
      return {
        success: false,
        error: `Annual premium is below the ${state} minimum of $${minPremium}.`,
      };
    }
    if (!policyData.effective_date || !policyData.expiry_date) {
      return { success: false, error: 'Effective and expiry dates are required.' };
    }
    if (new Date(policyData.expiry_date) <= new Date(policyData.effective_date)) {
      return { success: false, error: 'Expiry date must be after the effective date.' };
    }

    const policy_id = `POL-${Date.now()}`;
    const newPolicy = {
      policy_id,
      user_id: userId,
      customer_name: user.name,
      line_of_business: policyData.line_of_business,
      state,
      status: 'QUOTE',
      coverage_limit: coverage,
      deductible,
      premium,
      effective_date: policyData.effective_date,
      expiry_date: policyData.expiry_date,
    };
    setPolicies((prev) => [...prev, newPolicy]);
    logActivity(`Quote ${policy_id} created for ${user.name}`);
    return { success: true, policy_id };
  }

  function fileClaim(claimData, policyId, userId) {
    const policy = policies.find((p) => p.policy_id === policyId);
    if (!policy) return { success: false, error: 'Policy not found.' };
    if (policy.user_id !== userId) {
      return { success: false, error: 'This policy does not belong to you.' };
    }
    if (policy.status !== 'ACTIVE') {
      return {
        success: false,
        error: 'Policy must be active before filing claims. Contact your agent.',
      };
    }

    const claimAmount = Number(claimData.claim_amount);
    if (!Number.isFinite(claimAmount) || claimAmount <= 0) {
      return { success: false, error: 'Claim amount must be greater than 0.' };
    }
    if (claimAmount > policy.coverage_limit) {
      return {
        success: false,
        error: 'Claim amount cannot exceed the coverage limit.',
      };
    }
    if (!claimData.loss_date) {
      return { success: false, error: 'Loss date is required.' };
    }
    const lossDate = new Date(claimData.loss_date);
    if (
      lossDate < new Date(policy.effective_date) ||
      lossDate > new Date(policy.expiry_date)
    ) {
      return {
        success: false,
        error: 'Loss date must be within the policy period.',
      };
    }
    if (!claimData.loss_type) {
      return { success: false, error: 'Loss type is required.' };
    }
    if (!claimData.loss_description || claimData.loss_description.trim().length < 10) {
      return {
        success: false,
        error: 'Loss description must be at least 10 characters.',
      };
    }

    const payout = Math.max(0, claimAmount - policy.deductible);
    const claim_id = `CLM-${Date.now()}`;
    const newClaim = {
      claim_id,
      policy_id: policyId,
      user_id: userId,
      customer_name: policy.customer_name,
      loss_date: claimData.loss_date,
      loss_type: claimData.loss_type,
      loss_description: claimData.loss_description.trim(),
      claim_amount: claimAmount,
      deductible: policy.deductible,
      payout,
      status: 'FNOL',
    };
    setClaims((prev) => [...prev, newClaim]);
    logActivity(`Claim ${claim_id} filed (FNOL) on ${policyId}`);
    return { success: true, claim_id, payout };
  }

  function updatePolicyStatus(policyId, newStatus, agentId) {
    const agent = USERS.find((u) => u.id === agentId);
    if (!agent || agent.role !== 'agent') {
      return { success: false, error: 'Only agents can update policy status.' };
    }
    const policy = policies.find((p) => p.policy_id === policyId);
    if (!policy) return { success: false, error: 'Policy not found.' };
    const allowed = POLICY_TRANSITIONS[policy.status] ?? [];
    if (!allowed.includes(newStatus)) {
      return {
        success: false,
        error: `Cannot change policy from ${policy.status} to ${newStatus}.`,
      };
    }
    setPolicies((prev) =>
      prev.map((p) =>
        p.policy_id === policyId ? { ...p, status: newStatus } : p
      )
    );
    logActivity(`Policy ${policyId} status changed to ${newStatus} by ${agent.name}`);
    return { success: true };
  }

  function updateClaimStatus(claimId, newStatus, agentId) {
    const agent = USERS.find((u) => u.id === agentId);
    if (!agent || agent.role !== 'agent') {
      return { success: false, error: 'Only agents can update claim status.' };
    }
    const claim = claims.find((c) => c.claim_id === claimId);
    if (!claim) return { success: false, error: 'Claim not found.' };
    const allowed = CLAIM_TRANSITIONS[claim.status] ?? [];
    if (!allowed.includes(newStatus)) {
      return {
        success: false,
        error: `Cannot change claim from ${claim.status} to ${newStatus}.`,
      };
    }
    setClaims((prev) =>
      prev.map((c) => (c.claim_id === claimId ? { ...c, status: newStatus } : c))
    );
    logActivity(`Claim ${claimId} moved to ${newStatus} by ${agent.name}`);
    return { success: true };
  }

  // Selectors -----------------------------------------------------------
  function getPoliciesForUser(userId) {
    return policies.filter((p) => p.user_id === userId);
  }

  function getClaimsForUser(userId) {
    return claims.filter((c) => c.user_id === userId);
  }

  function getPolicyById(policyId) {
    return policies.find((p) => p.policy_id === policyId) ?? null;
  }

  function getClaimsForPolicy(policyId) {
    return claims.filter((c) => c.policy_id === policyId);
  }

  const value = useMemo(
    () => ({
      currentUser,
      policies,
      claims,
      activity,
      users: USERS,
      login,
      logout,
      createQuote,
      fileClaim,
      updatePolicyStatus,
      updateClaimStatus,
      getPoliciesForUser,
      getClaimsForUser,
      getPolicyById,
      getClaimsForPolicy,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser, policies, claims, activity]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
