import { createContext, useContext, useState } from 'react';
import { initialPolicies, initialClaims, users } from '../data/initialState';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [policies, setPolicies] = useState(initialPolicies);
  const [claims, setClaims] = useState(initialClaims);
  const [currentUser, setCurrentUser] = useState(null);

  const login = (userId) => {
    setCurrentUser(users.find(u => u.id === userId));
  };
  const logout = () => setCurrentUser(null);

  const createQuote = (data) => {
    const id = 'POL-' + Date.now();
    const newPolicy = { ...data, id, owner: currentUser.id, status: 'QUOTE' };
    setPolicies([...policies, newPolicy]);
    return id;
  };

  const fileClaim = (policyId, data) => {
    const policy = policies.find(p => p.id === policyId);
    const payout = Math.max(0, data.amount - policy.deductible);
    const id = 'CLM-' + Date.now();
    const newClaim = { ...data, id, policyId, status: 'FNOL', payout, deductible: policy.deductible };
    setClaims([...claims, newClaim]);
    return { id, payout };
  };

  const bindPolicy = (policyId) => {
    setPolicies(policies.map(p => p.id === policyId ? {...p, status:'ACTIVE'} : p));
  };

  const updateClaimStatus = (claimId, status) => {
    setClaims(claims.map(c => c.id === claimId ? {...c, status} : c));
  };

  return (
    <AppContext.Provider value={{ policies, claims, currentUser, users, login, logout, createQuote, fileClaim, bindPolicy, updateClaimStatus }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
