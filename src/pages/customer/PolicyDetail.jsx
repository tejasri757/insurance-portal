import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'24px', maxWidth:'520px', marginBottom:'16px' };
const label = { display:'block', color:'#64748B', fontSize:'12px', fontWeight:500,
  textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'4px' };
const input = { width:'100%', border:'1px solid #E2E8F0', borderRadius:'6px',
  padding:'8px 10px', marginBottom:'16px', fontSize:'14px' };
const button = { background:'#2563EB', color:'#FFFFFF', border:'none', borderRadius:'6px',
  padding:'10px 16px', fontSize:'14px', fontWeight:600, cursor:'pointer', marginRight:'12px' };
const secondary = { ...button, background:'#FFFFFF', color:'#2563EB', border:'1px solid #2563EB' };

export default function PolicyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { policies, claims, currentUser, fileClaim } = useApp();
  const [form, setForm] = useState({ amount:'', lossDate:'', description:'' });
  const [result, setResult] = useState(null);

  const policy = policies.find(p => p.id === id);

  if (!policy) {
    return <div style={page}><h1 style={{color:'#1E3A5F'}}>Policy not found</h1></div>;
  }
  if (policy.owner !== currentUser.id) {
    return <div style={page}><h1 style={{color:'#DC2626'}}>Access denied</h1></div>;
  }

  const policyClaims = claims.filter(c => c.policyId === policy.id);

  const amountError = form.amount !== '' && Number(form.amount) > policy.coverage
    ? `Claim amount cannot exceed the coverage limit of $${policy.coverage}.`
    : '';
  const lossDateError = form.lossDate !== '' &&
    (form.lossDate < policy.effective || form.lossDate > policy.expiry)
    ? `Loss date must fall inside the policy coverage period (${policy.effective} to ${policy.expiry}).`
    : '';

  const submitClaim = (e) => {
    e.preventDefault();
    if (amountError || lossDateError) return;
    const claim = fileClaim(policy.id, {
      amount: Number(form.amount),
      lossDate: form.lossDate,
      description: form.description
    });
    setResult(claim);
    setForm({ amount:'', lossDate:'', description:'' });
  };

  return (
    <div style={page}>
      <h1 style={{color:'#1E3A5F', fontWeight:600}}>{policy.id}</h1>
      <div style={card}>
        <StatusBadge status={policy.status} />
        <p style={{color:'#1E293B', fontSize:'14px'}}>
          {policy.type} · {policy.state}<br />
          Premium ${policy.premium} · Coverage ${policy.coverage} · Deductible ${policy.deductible}<br />
          Effective {policy.effective} — Expires {policy.expiry}
        </p>
      </div>

      <div style={card}>
        <h2 style={{color:'#1E3A5F', fontWeight:600, marginTop:0, fontSize:'18px'}}>Claims</h2>
        {policyClaims.length === 0 && <p style={{color:'#64748B'}}>No claims on this policy.</p>}
        {policyClaims.map(c => (
          <div key={c.id} style={{marginBottom:'12px'}}>
            <strong style={{color:'#1E293B'}}>{c.id}</strong> <StatusBadge status={c.status} />
            <div style={{color:'#64748B', fontSize:'14px'}}>
              ${c.amount} claimed · payout ${c.payout} · {c.lossDate}
            </div>
          </div>
        ))}
      </div>

      {policy.status === 'ACTIVE' && (
        <form style={card} onSubmit={submitClaim}>
          <h2 style={{color:'#1E3A5F', fontWeight:600, marginTop:0, fontSize:'18px'}}>File a Claim</h2>
          <label style={label}>Claim Amount</label>
          <input style={input} type="number" required value={form.amount}
            onChange={e => setForm({ ...form, amount: e.target.value })} />
          {amountError && <p style={{color:'#DC2626', fontSize:'14px'}}>{amountError}</p>}
          <label style={label}>Loss Date</label>
          <input style={input} type="date" required value={form.lossDate}
            onChange={e => setForm({ ...form, lossDate: e.target.value })} />
          {lossDateError && <p style={{color:'#DC2626', fontSize:'14px'}}>{lossDateError}</p>}
          <label style={label}>Description</label>
          <input style={input} type="text" required value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} />
          <button style={button} type="submit" disabled={!!(amountError || lossDateError)}>Submit Claim</button>
          {result && (
            <p style={{color:'#059669', fontSize:'14px'}}>
              Claim {result.id} filed. Estimated payout ${result.payout}.
            </p>
          )}
        </form>
      )}

      <button style={secondary} onClick={() => navigate('/customer/policies')}>Back to My Policies</button>
    </div>
  );
}
