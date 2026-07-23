import { Link } from 'react-router-dom';
import { DocumentPlusIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { useApp } from '../../context/AppContext';
import PolicyCard from '../../components/PolicyCard';
import ClaimCard from '../../components/ClaimCard';
import { formatCurrency } from '../../utils/format';

export default function CustomerDashboard() {
  const { currentUser, getPoliciesForUser, getClaimsForUser } = useApp();
  const policies = getPoliciesForUser(currentUser.id);
  const claims = getClaimsForUser(currentUser.id);

  const activePolicies = policies.filter((p) => p.status === 'ACTIVE');
  const openClaims = claims.filter(
    (c) => c.status === 'FNOL' || c.status === 'UNDER_REVIEW'
  );
  const totalCoverage = activePolicies.reduce(
    (sum, p) => sum + p.coverage_limit,
    0
  );

  const recentPolicies = [...policies].slice(-3).reverse();
  const recentClaims = [...claims].slice(-3).reverse();

  return (
    <div>
      <h1 className="page-title">Welcome back, {currentUser.name}</h1>
      <p className="page-subtitle">Here is an overview of your coverage.</p>

      <div className="card-grid grid-3">
        <div className="stat-card green">
          <div className="stat-label">Active Policies</div>
          <div className="stat-value">{activePolicies.length}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Open Claims</div>
          <div className="stat-value">{openClaims.length}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Coverage</div>
          <div className="stat-value">{formatCurrency(totalCoverage)}</div>
        </div>
      </div>

      <div className="flex-gap mt-24">
        <Link to="/customer/quote" className="btn btn-primary">
          <DocumentPlusIcon className="sidebar-icon" />
          Start New Quote
        </Link>
        <Link to="/customer/policies" className="btn btn-secondary">
          <ClipboardDocumentListIcon className="sidebar-icon" />
          View My Policies
        </Link>
      </div>

      <h2 className="section-title">Recent Policies</h2>
      {recentPolicies.length === 0 ? (
        <div className="empty-state card">No policies yet.</div>
      ) : (
        <div className="card-grid grid-3">
          {recentPolicies.map((p) => (
            <PolicyCard
              key={p.policy_id}
              policy={p}
              to={`/customer/policies/${p.policy_id}`}
            />
          ))}
        </div>
      )}

      <h2 className="section-title">Recent Claims</h2>
      {recentClaims.length === 0 ? (
        <div className="empty-state card">No claims filed yet.</div>
      ) : (
        <div className="card-grid grid-3">
          {recentClaims.map((c) => (
            <ClaimCard key={c.claim_id} claim={c} />
          ))}
        </div>
      )}
    </div>
  );
}
