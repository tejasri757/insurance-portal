import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'20px', marginBottom:'16px', maxWidth:'520px' };
const button = { background:'#FFFFFF', color:'#2563EB', border:'1px solid #2563EB',
  borderRadius:'6px', padding:'8px 14px', fontSize:'14px', fontWeight:600, cursor:'pointer' };

export default function MyPolicies() {
  const { policies, currentUser } = useApp();
  const navigate = useNavigate();
  const myPolicies = policies.filter(p => p.owner === currentUser.id);

  return (
    <div style={page}>
      <h1 style={{color:'#1E3A5F', fontWeight:600}}>My Policies</h1>
      {myPolicies.length === 0 && <p style={{color:'#64748B'}}>You have no policies yet.</p>}
      {myPolicies.map(p => (
        <div key={p.id} style={card}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <strong style={{color:'#1E293B'}}>{p.id} — {p.type}</strong>
            <StatusBadge status={p.status} />
          </div>
          <div style={{color:'#64748B', fontSize:'14px', margin:'8px 0'}}>
            {p.state} · Premium ${p.premium} · Coverage ${p.coverage} · Deductible ${p.deductible}
          </div>
          <button style={button} onClick={() => navigate(`/customer/policies/${p.id}`)}>
            View Details
          </button>
        </div>
      ))}
      <button style={button} onClick={() => navigate('/customer/dashboard')}>Back to Dashboard</button>
    </div>
  );
}
