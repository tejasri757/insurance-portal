import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'20px', minWidth:'180px' };
const button = { background:'#2563EB', color:'#FFFFFF', border:'none', borderRadius:'6px',
  padding:'10px 16px', fontSize:'14px', fontWeight:600, cursor:'pointer', marginRight:'12px' };

function Metric({ title, value }) {
  return (
    <div style={card}>
      <div style={{color:'#64748B', fontSize:'12px', fontWeight:500, textTransform:'uppercase'}}>{title}</div>
      <div style={{color:'#1E293B', fontSize:'28px', fontWeight:600}}>{value}</div>
    </div>
  );
}

export default function AgentDashboard() {
  const { policies, claims, currentUser, logout } = useApp();
  const navigate = useNavigate();

  const openClaims = claims.filter(c => c.status === 'FNOL' || c.status === 'UNDER_REVIEW').length;
  const premium = policies.reduce((sum, p) => sum + p.premium, 0);

  return (
    <div style={page}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1 style={{color:'#1E3A5F', fontWeight:600}}>Agent Dashboard — {currentUser.name}</h1>
        <button style={{...button, background:'#64748B'}} onClick={() => { logout(); navigate('/login'); }}>
          Log out
        </button>
      </div>

      <div style={{display:'flex', gap:'16px', margin:'24px 0', flexWrap:'wrap'}}>
        <Metric title="Total Policies" value={policies.length} />
        <Metric title="Pending Quotes" value={policies.filter(p => p.status === 'QUOTE').length} />
        <Metric title="Open Claims" value={openClaims} />
        <Metric title="Total Premium" value={`$${premium}`} />
      </div>

      <button style={button} onClick={() => navigate('/agent/policies')}>All Policies</button>
      <button style={button} onClick={() => navigate('/agent/claims')}>Claims Queue</button>
    </div>
  );
}
