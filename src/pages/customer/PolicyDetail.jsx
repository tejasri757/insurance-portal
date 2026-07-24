import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '24px', maxWidth: '560px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
};
const label = { display: 'block', color: '#64748B', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', marginTop: '14px' };
const input = { width: '100%', boxSizing: 'border-box', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px 10px', fontSize: '14px' };
const primaryBtn = { background: '#2563EB', color: '#fff', border: 'none', borderRadius: '6px', padding: '10px 16px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginTop: '16px' };

export default function PolicyDetail() {
  const { id } = useParams();
  const { policies, currentUser, fileClaim } = useApp();
  const [form, setForm] = useState({ amount: '', lossDate: '', description: '' });
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  if (!currentUser) return null;

  const policy = policies.find(p => p.id === id);
  if (!policy) return <div style={wrap}><h1 style={{ color: '#1E3A5F' }}>Policy not found</h1></div>;

  if (policy.owner !== currentUser.id) {
    return (
      <div style={wrap}>
        <div style={{ ...card, borderColor: '#FEE2E2' }}>
          <h1 style={{ color: '#DC2626', fontWeight: 600, marginTop: 0 }}>Access denied</h1>
          <p style={{ color: '#64748B' }}>You do not have permission to view this policy.</p>
        </div>
      </div>
    );
  }

  const set = (k, v) => setForm({ ...form, [k]: v });

  const submit = () => {
    const amount = Number(form.amount);
    if (!(amount > 0)) { setError('Claim amount must be greater than 0.'); return; }
    if (amount > policy.coverage) { setError('Claim amount cannot exceed coverage limit.'); return; }
    if (!form.lossDate) { setError('Loss date is required.'); return; }
    if (form.lossDate < policy.effective || form.lossDate > policy.expiry) {
      setError('Loss date must be within the policy period.'); return;
    }
    setError('');
    const res = fileClaim(policy.id, { amount, lossDate: form.lossDate, description: form.description });
    setResult(res);
    setForm({ amount: '', lossDate: '', description: '' });
  };

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>Policy {policy.id}</h1>
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ color: '#1E293B' }}>{policy.type} · {policy.state}</strong>
          <StatusBadge status={policy.status} />
        </div>
        <div style={{ color: '#64748B', fontSize: '14px', marginTop: '12px', lineHeight: 1.8 }}>
          <div>Premium: ${policy.premium}/yr</div>
          <div>Coverage: ${policy.coverage.toLocaleString()}</div>
          <div>Deductible: ${policy.deductible.toLocaleString()}</div>
          <div>Effective: {policy.effective}</div>
          <div>Expiry: {policy.expiry}</div>
        </div>
      </div>

      {policy.status === 'ACTIVE' && (
        <div style={{ ...card, marginTop: '24px' }}>
          <h2 style={{ color: '#1E3A5F', fontWeight: 600, marginTop: 0 }}>File a Claim</h2>
          <label style={label}>Claim Amount ($)</label>
          <input style={input} type="number" value={form.amount} onChange={e => set('amount', e.target.value)} />
          <label style={label}>Loss Date</label>
          <input style={input} type="date" value={form.lossDate} onChange={e => set('lossDate', e.target.value)} />
          <label style={label}>Description</label>
          <input style={input} value={form.description} onChange={e => set('description', e.target.value)} />
          {error && <p style={{ color: '#DC2626', fontSize: '14px', marginTop: '12px' }}>{error}</p>}
          {result && (
            <p style={{ color: '#059669', fontSize: '14px', marginTop: '12px' }}>
              Claim {result.id} filed. Estimated payout: ${result.payout.toLocaleString()}
            </p>
          )}
          <button style={primaryBtn} onClick={submit}>Submit Claim</button>
        </div>
      )}
    </div>
  );
}
