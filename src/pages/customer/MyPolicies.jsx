import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import PolicyCard from '../../components/PolicyCard';

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'QUOTE', label: 'Quotes' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function MyPolicies() {
  const { currentUser, getPoliciesForUser } = useApp();
  const [tab, setTab] = useState('ALL');
  const policies = getPoliciesForUser(currentUser.id);

  const filtered =
    tab === 'ALL' ? policies : policies.filter((p) => p.status === tab);

  return (
    <div>
      <h1 className="page-title">My Policies</h1>
      <p className="page-subtitle">All policies and quotes on your account.</p>

      <div className="filter-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`filter-tab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state card">No policies in this category.</div>
      ) : (
        <div className="card-grid grid-2">
          {filtered.map((p) => (
            <PolicyCard
              key={p.policy_id}
              policy={p}
              to={`/customer/policies/${p.policy_id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
