import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatLob } from '../../utils/format';

export default function AllPolicies() {
  const { currentUser, policies, updatePolicyStatus } = useApp();
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState(null); // policy awaiting bind confirmation
  const [error, setError] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = policies.filter(
    (p) =>
      !q ||
      p.customer_name.toLowerCase().includes(q) ||
      p.policy_id.toLowerCase().includes(q)
  );

  function confirmBind() {
    const res = updatePolicyStatus(pending.policy_id, 'ACTIVE', currentUser.id);
    if (!res.success) setError(res.error);
    else setError('');
    setPending(null);
  }

  return (
    <div>
      <h1 className="page-title">All Policies</h1>
      <p className="page-subtitle">Every policy across all customers.</p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group" style={{ maxWidth: 360 }}>
        <input
          className="form-input"
          placeholder="Search by customer name or policy ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state card">No matching policies.</div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Policy ID</th>
              <th>Customer</th>
              <th>Type</th>
              <th>State</th>
              <th>Status</th>
              <th>Premium</th>
              <th>Coverage</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.policy_id}>
                <td>{p.policy_id}</td>
                <td>{p.customer_name}</td>
                <td>{formatLob(p.line_of_business)}</td>
                <td>{p.state}</td>
                <td><StatusBadge status={p.status} /></td>
                <td>{formatCurrency(p.premium)}/yr</td>
                <td>{formatCurrency(p.coverage_limit)}</td>
                <td>
                  {p.status === 'QUOTE' && (
                    <button
                      className="btn btn-success"
                      onClick={() => setPending(p)}
                    >
                      Bind Policy
                    </button>
                  )}
                  {p.status === 'ACTIVE' && (
                    <button className="btn btn-secondary" disabled>
                      View
                    </button>
                  )}
                  {p.status === 'CANCELLED' && (
                    <span className="text-muted">Cancelled</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pending && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Confirm Bind</h3>
            <p>
              Bind {pending.policy_id} for {pending.customer_name}?
            </p>
            <p className="text-muted">
              Coverage: {formatCurrency(pending.coverage_limit)} | Premium:{' '}
              {formatCurrency(pending.premium)}/yr
            </p>
            <div className="flex-gap mt-16">
              <button className="btn btn-secondary" onClick={() => setPending(null)}>
                Cancel
              </button>
              <button className="btn btn-success" onClick={confirmBind}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
