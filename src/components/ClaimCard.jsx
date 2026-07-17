import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate } from '../utils/format';

export default function ClaimCard({ claim, showCustomer = false, children }) {
  return (
    <div className="entity-card">
      <div className="entity-card-header">
        <div className="entity-card-title">
          <div>
            <div>{claim.claim_id}</div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              {claim.policy_id}
              {showCustomer ? ` · ${claim.customer_name}` : ''}
            </div>
          </div>
        </div>
        <StatusBadge status={claim.status} />
      </div>
      <div className="entity-meta">
        <span>
          Loss Type: <strong>{claim.loss_type}</strong>
        </span>
        <span>
          Loss Date: <strong>{formatDate(claim.loss_date)}</strong>
        </span>
      </div>
      <div className="entity-meta">
        <span>
          Amount: <strong>{formatCurrency(claim.claim_amount)}</strong>
        </span>
        <span>
          Deductible: <strong>{formatCurrency(claim.deductible)}</strong>
        </span>
        <span>
          Payout: <strong>{formatCurrency(claim.payout)}</strong>
        </span>
      </div>
      <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>
        {claim.loss_description}
      </p>
      {children}
    </div>
  );
}
