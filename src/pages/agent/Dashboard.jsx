import { useApp } from '../../context/AppContext';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
};
const kpiLabel = { color: '#64748B', fontSize: '13px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' };
const kpiValue = { color: '#1E293B', fontSize: '32px', fontWeight: 700 };

export default function Dashboard() {
  const { policies, claims, currentUser } = useApp();
  if (!currentUser) return null;

  const totalPolicies = policies.length;
  const activePolicies = policies.filter(p => p.status === 'ACTIVE').length;
  const openClaims = claims.filter(c => c.status === 'FNOL' || c.status === 'UNDER_REVIEW').length;
  const totalPayout = claims.reduce((sum, c) => sum + (c.payout || 0), 0);

  const metrics = [
    { label: 'Total Policies', value: totalPolicies },
    { label: 'Active Policies', value: activePolicies },
    { label: 'Open Claims', value: openClaims },
    { label: 'Total Payout Exposure', value: `$${totalPayout.toLocaleString()}` }
  ];

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>Agent Dashboard</h1>
      <p style={{ color: '#64748B' }}>Welcome, {currentUser.name}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '24px' }}>
        {metrics.map(m => (
          <div key={m.label} style={card}>
            <div style={kpiLabel}>{m.label}</div>
            <div style={kpiValue}>{m.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
