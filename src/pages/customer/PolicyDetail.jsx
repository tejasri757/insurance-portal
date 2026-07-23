import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';
import ClaimCard from '../../components/ClaimCard';
import LobIcon from '../../components/LobIcon';
import { LOSS_TYPES } from '../../data/initialState';
import { formatCurrency, formatDate, formatLob } from '../../utils/format';

export default function PolicyDetail() {
  const { id } = useParams();
  const { currentUser, getPolicyById, getClaimsForPolicy, fileClaim } = useApp();
  const policy = getPolicyById(id);

  const [form, setForm] = useState({
    loss_date: '',
    loss_type: '',
    loss_description: '',
    claim_amount: '',
  });
  const [result, setResult] = useState(null);

  if (!policy) {
    return (
      <div>
        <div className="alert alert-error">Policy not found.</div>
        <Link to="/customer/policies" className="btn btn-secondary">
          Back to My Policies
        </Link>
      </div>
    );
  }

  // Data isolation: a customer cannot view another customer's policy.
  if (policy.user_id !== currentUser.id) {
    return (
      <div>
        <div className="alert alert-error">
          You do not have access to this policy.
        </div>
        <Link to="/customer/policies" className="btn btn-secondary">
          Back to My Policies
        </Link>
      </div>
    );
  }

  const claims = getClaimsForPolicy(policy.policy_id);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const claimAmount = Number(form.claim_amount);
  const estimatedPayout = Math.max(0, claimAmount - policy.deductible);
  const descTooShort =
    form.loss_description !== '' && form.loss_description.trim().length < 10;

  function handleSubmit(e) {
    e.preventDefault();
    const res = fileClaim(form, policy.policy_id, currentUser.id);
    setResult(res);
    if (res.success) {
      setForm({ loss_date: '', loss_type: '', loss_description: '', claim_amount: '' });
    }
  }

  return (
    <div>
      <div className="flex-between mb-16">
        <h1 className="page-title" style={{ margin: 0 }}>
          Policy {policy.policy_id}
        </h1>
        <StatusBadge status={policy.status} />
      </div>

      {/* Policy information */}
      <div className="card">
        <div className="entity-card-title mb-16">
          <LobIcon lob={policy.line_of_business} />
          <strong>{formatLob(policy.line_of_business)} Policy</strong>
        </div>
        <div className="detail-grid">
          <Detail label="Policy ID" value={policy.policy_id} />
          <Detail label="Status" value={policy.status} />
          <Detail label="Coverage Type" value={formatLob(policy.line_of_business)} />
          <Detail label="State" value={policy.state} />
          <Detail label="Coverage Limit" value={formatCurrency(policy.coverage_limit)} />
          <Detail label="Deductible" value={formatCurrency(policy.deductible)} />
          <Detail label="Annual Premium" value={`${formatCurrency(policy.premium)}/yr`} />
          <Detail label="Monthly Premium" value={formatCurrency(policy.premium / 12)} />
          <Detail label="Effective Date" value={formatDate(policy.effective_date)} />
          <Detail label="Expiry Date" value={formatDate(policy.expiry_date)} />
        </div>
      </div>

      {/* File a claim */}
      <h2 className="section-title">File a Claim</h2>
      {policy.status === 'QUOTE' && (
        <div className="alert alert-warning">
          Policy must be active before filing claims. Contact your agent.
        </div>
      )}
      {policy.status === 'CANCELLED' && (
        <div className="alert alert-error">Policy cancelled</div>
      )}
      {policy.status === 'ACTIVE' && (
        <div className="card">
          {result && (
            <div className={`alert ${result.success ? 'alert-success' : 'alert-error'}`}>
              {result.success
                ? `Claim ${result.claim_id} filed successfully (FNOL). Estimated payout: ${formatCurrency(result.payout)}.`
                : result.error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="detail-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="loss_date">Loss Date</label>
                <input
                  id="loss_date"
                  type="date"
                  className="form-input"
                  value={form.loss_date}
                  onChange={(e) => update('loss_date', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="loss_type">Loss Type</label>
                <select
                  id="loss_type"
                  className="form-select"
                  value={form.loss_type}
                  onChange={(e) => update('loss_type', e.target.value)}
                  required
                >
                  <option value="">Select loss type</option>
                  {LOSS_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="claim_amount">Claim Amount ($)</label>
                <input
                  id="claim_amount"
                  type="number"
                  className="form-input"
                  value={form.claim_amount}
                  onChange={(e) => update('claim_amount', e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label" htmlFor="loss_description">Loss Description</label>
                <textarea
                  id="loss_description"
                  className="form-textarea"
                  value={form.loss_description}
                  onChange={(e) => update('loss_description', e.target.value)}
                  required
                />
                <div className="form-helper">Minimum 10 characters</div>
                {descTooShort && (
                  <div className="form-error">
                    Loss description must be at least 10 characters.
                  </div>
                )}
              </div>
            </div>
            {form.claim_amount !== '' && (
              <div className="alert alert-info">
                Estimated payout: {formatCurrency(estimatedPayout)} (after{' '}
                {formatCurrency(policy.deductible)} deductible)
              </div>
            )}
            <button type="submit" className="btn btn-primary">
              Submit Claim
            </button>
          </form>
        </div>
      )}

      {/* Claims history */}
      <h2 className="section-title">Claims History</h2>
      {claims.length === 0 ? (
        <div className="empty-state card">No claims on this policy.</div>
      ) : (
        <div className="card-grid grid-2">
          {claims.map((c) => (
            <ClaimCard key={c.claim_id} claim={c} />
          ))}
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{value}</div>
    </div>
  );
}
