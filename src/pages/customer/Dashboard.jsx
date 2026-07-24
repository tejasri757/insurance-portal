import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'20px', minWidth:'180px' };
const button = { background:'#2563EB', color:'#FFFFFF', border:'none', borderRadius:'6px',
  padding:'10px 16px', fontSize:'14px', fontWeight:600, cursor:'pointer', marginRight:'12px' };

export default function CustomerDashboard() {
  const { policies, claims, currentUser, logout } = useApp();
  const navigate = useNavigate();

  const myPolicies = policies.filter(p => p.owner === currentUser.id);
  const myClaims = claims.filter(c => myPolicies.some(p => p.id === c.policyId));

  return (
    <div style={page}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1 style={{color:'#1E3A5F', fontWeight:600}}>Welcome, {currentUser.name}</h1>
        <button style={{...button, background:'#64748B'}} onClick={() => { logout(); navigate('/login'); }}>
          Log out
        </button>
      </div>

      <div style={{display:'flex', gap:'16px', margin:'24px 0'}}>
        <div style={card}>
          <div style={{color:'#64748B', fontSize:'12px', fontWeight:500, textTransform:'uppercase'}}>My Policies</div>
          <div style={{color:'#1E293B', fontSize:'28px', fontWeight:600}}>{myPolicies.length}</div>
        </div>
        <div style={card}>
          <div style={{color:'#64748B', fontSize:'12px', fontWeight:500, textTransform:'uppercase'}}>Active Policies</div>
          <div style={{color:'#1E293B', fontSize:'28px', fontWeight:600}}>
            {myPolicies.filter(p => p.status === 'ACTIVE').length}
          </div>
        </div>
        <div style={card}>
          <div style={{color:'#64748B', fontSize:'12px', fontWeight:500, textTransform:'uppercase'}}>My Claims</div>
          <div style={{color:'#1E293B', fontSize:'28px', fontWeight:600}}>{myClaims.length}</div>
        </div>
      </div>

      <button style={button} onClick={() => navigate('/customer/quote')}>Start New Quote</button>
      <button style={button} onClick={() => navigate('/customer/policies')}>View My Policies</button>
    </div>
  );
}
