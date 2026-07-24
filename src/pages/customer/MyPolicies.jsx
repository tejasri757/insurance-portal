import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', cursor: 'pointer'
};

export default function MyPolicies() {
  const navigate = useNavigate();
  const { policies, currentUser } = useApp();
  if (!currentUser) return null;

  const mine = policies.filter(p => p.owner === currentUser.id);

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>My Policies</h1>
      {mine.length === 0 && <p style={{ color: '#64748B' }}>You have no policies yet.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px', marginTop: '16px' }}>
        {mine.map(p => (
          <div key={p.id} style={card} onClick={() => navigate(`/customer/policies/${p.id}`)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: '#1E293B' }}>{p.id}</strong>
              <StatusBadge status={p.status} />
            </div>
            <div style={{ color: '#64748B', fontSize: '14px', marginTop: '10px', lineHeight: 1.7 }}>
              <div>{p.type} · {p.state}</div>
              <div>Premium: ${p.premium}/yr</div>
              <div>Coverage: ${p.coverage.toLocaleString()}</div>
              <div>Deductible: ${p.deductible.toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
