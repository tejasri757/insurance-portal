import { Link } from 'react-router-dom';
import { QueueListIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import { useApp } from '../../context/AppContext';

export default function AgentDashboard() {
  const { policies, claims, activity, users } = useApp();

  const totalPolicies = policies.length;
  const totalCustomers = users.filter((u) => u.role === 'customer').length;
  const openClaims = claims.filter(
    (c) => c.status === 'FNOL' || c.status === 'UNDER_REVIEW'
  ).length;
  const pendingQuotes = policies.filter((p) => p.status === 'QUOTE').length;

  const recentActivity = activity.slice(0, 10);

  return (
    <div>
      <h1 className="page-title">Agent Dashboard</h1>
      <p className="page-subtitle">Portfolio overview and recent activity.</p>

      <div className="card-grid grid-4">
        <div className="stat-card navy">
          <div className="stat-label">Total Policies</div>
          <div className="stat-value">{totalPolicies}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Total Customers</div>
          <div className="stat-value">{totalCustomers}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Open Claims</div>
          <div className="stat-value">{openClaims}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Pending Quotes</div>
          <div className="stat-value">{pendingQuotes}</div>
        </div>
      </div>

      <div className="flex-gap mt-24">
        <Link to="/agent/claims" className="btn btn-primary">
          <QueueListIcon className="sidebar-icon" />
          Review Claims Queue
        </Link>
        <Link to="/agent/policies" className="btn btn-secondary">
          <DocumentTextIcon className="sidebar-icon" />
          View All Policies
        </Link>
      </div>

      <h2 className="section-title">Recent Activity</h2>
      <div className="card">
        {recentActivity.length === 0 ? (
          <div className="empty-state">No recent activity.</div>
        ) : (
          <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {recentActivity.map((a) => (
              <li
                key={a.id}
                style={{
                  paddingBottom: 8,
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                {a.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
