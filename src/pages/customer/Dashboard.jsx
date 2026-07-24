import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
};
const primaryBtn = {
  background: '#2563EB', color: '#fff', border: 'none', borderRadius: '6px',
  padding: '10px 16px', fontSize: '14px', fontWeight: 600, cursor: 'pointer'
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser, policies, claims } = useApp();

  if (!currentUser) return null;

  const myPolicies = policies.filter(p => p.owner === currentUser.id);
  const myPolicyIds = myPolicies.map(p => p.id);
  const myClaims = claims.filter(c => myPolicyIds.includes(c.policyId));

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>Welcome, {currentUser.name}</h1>
      <p style={{ color: '#64748B' }}>Customer Dashboard</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', margin: '24px 0' }}>
        <div style={card}>
          <div style={{ color: '#64748B', fontSize: '13px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>My Policies</div>
          <div style={{ color: '#1E293B', fontSize: '32px', fontWeight: 700 }}>{myPolicies.length}</div>
        </div>
        <div style={card}>
          <div style={{ color: '#64748B', fontSize: '13px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>My Claims</div>
          <div style={{ color: '#1E293B', fontSize: '32px', fontWeight: 700 }}>{myClaims.length}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button style={primaryBtn} onClick={() => navigate('/customer/quote')}>Start New Quote</button>
        <button style={primaryBtn} onClick={() => navigate('/customer/policies')}>View My Policies</button>
      </div>
    </div>
  );
}
