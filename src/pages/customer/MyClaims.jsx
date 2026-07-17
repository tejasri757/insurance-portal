import { Fragment, useState } from 'react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/format';

const TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'OPEN', label: 'Open' },
  { key: 'CLOSED', label: 'Closed' },
];

const OPEN_STATUSES = ['FNOL', 'UNDER_REVIEW', 'APPROVED'];

export default function MyClaims() {
  const { currentUser, getClaimsForUser } = useApp();
  const [tab, setTab] = useState('ALL');
  const [expanded, setExpanded] = useState(null);
  const claims = getClaimsForUser(currentUser.id);

  const filtered = claims.filter((c) => {
    if (tab === 'OPEN') return OPEN_STATUSES.includes(c.status);
    if (tab === 'CLOSED') return !OPEN_STATUSES.includes(c.status);
    return true;
  });

  return (
    <div>
      <h1 className="page-title">My Claims</h1>
      <p className="page-subtitle">Track the status of your claims.</p>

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
        <div className="empty-state card">No claims in this category.</div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Claim ID</th>
              <th>Policy</th>
              <th>Loss Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Payout</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <Fragment key={c.claim_id}>
                <tr
                  className="expandable-row"
                  onClick={() =>
                    setExpanded(expanded === c.claim_id ? null : c.claim_id)
                  }
                >
                  <td>{c.claim_id}</td>
                  <td>{c.policy_id}</td>
                  <td>{formatDate(c.loss_date)}</td>
                  <td>{formatCurrency(c.claim_amount)}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>{formatCurrency(c.payout)}</td>
                </tr>
                {expanded === c.claim_id && (
                  <tr>
                    <td colSpan={6} style={{ background: '#f8fafc' }}>
                      <strong>{c.loss_type}</strong> — {c.loss_description}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
