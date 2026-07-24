import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'20px', marginBottom:'16px', maxWidth:'560px' };
const button = { background:'#2563EB', color:'#FFFFFF', border:'none', borderRadius:'6px',
  padding:'8px 14px', fontSize:'13px', fontWeight:600, cursor:'pointer', marginRight:'8px' };
const approve = { ...button, background:'#059669' };
const reject = { ...button, background:'#DC2626' };
const secondary = { ...button, background:'#FFFFFF', color:'#2563EB', border:'1px solid #2563EB' };

const order = { FNOL:0, UNDER_REVIEW:1, APPROVED:2, REJECTED:3, CLOSED:4 };

export default function ClaimsQueue() {
  const { claims, updateClaimStatus } = useApp();
  const navigate = useNavigate();
  const sorted = [...claims].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));

  return (
    <div style={page}>
      <h1 style={{color:'#1E3A5F', fontWeight:600}}>Claims Queue</h1>
      {sorted.map(c => (
        <div key={c.id} style={card}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <strong style={{color:'#1E293B'}}>{c.id} — {c.policyId}</strong>
            <StatusBadge status={c.status} />
          </div>
          <div style={{color:'#64748B', fontSize:'14px', margin:'8px 0'}}>
            ${c.amount} claimed · deductible ${c.deductible} · payout ${c.payout} · loss {c.lossDate}
            <br />{c.description}
          </div>
          {c.status === 'FNOL' && (
            <button style={button} onClick={() => updateClaimStatus(c.id, 'UNDER_REVIEW')}>
              Start Review
            </button>
          )}
          {c.status === 'UNDER_REVIEW' && (
            <>
              <button style={approve} onClick={() => updateClaimStatus(c.id, 'APPROVED')}>Approve</button>
              <button style={reject} onClick={() => updateClaimStatus(c.id, 'REJECTED')}>Reject</button>
            </>
          )}
          {c.status === 'APPROVED' && (
            <button style={button} onClick={() => updateClaimStatus(c.id, 'CLOSED')}>Close Claim</button>
          )}
        </div>
      ))}
      <button style={secondary} onClick={() => navigate('/agent/dashboard')}>Back to Dashboard</button>
    </div>
  );
}
