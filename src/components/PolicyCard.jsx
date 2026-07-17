import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import LobIcon from './LobIcon';
import { formatCurrency, formatDate, formatLob } from '../utils/format';

export default function PolicyCard({ policy, to }) {
  return (
    <div className="entity-card">
      <div className="entity-card-header">
        <div className="entity-card-title">
          <LobIcon lob={policy.line_of_business} />
          <div>
            <div>{policy.policy_id}</div>
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              {formatLob(policy.line_of_business)} · {policy.state}
            </div>
          </div>
        </div>
        <StatusBadge status={policy.status} />
      </div>
      <div className="entity-meta">
        <span>
          Coverage: <strong>{formatCurrency(policy.coverage_limit)}</strong>
        </span>
        <span>
          Deductible: <strong>{formatCurrency(policy.deductible)}</strong>
        </span>
        <span>
          Premium: <strong>{formatCurrency(policy.premium)}/yr</strong>
        </span>
      </div>
      <div className="entity-meta">
        <span>
          Effective: <strong>{formatDate(policy.effective_date)}</strong> →{' '}
          Expiry: <strong>{formatDate(policy.expiry_date)}</strong>
        </span>
      </div>
      {to && (
        <div>
          <Link to={to} className="btn btn-secondary">
            View Details
          </Link>
        </div>
      )}
    </div>
  );
}
