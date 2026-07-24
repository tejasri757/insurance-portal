import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { stateMins } from '../../data/initialState';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '24px', maxWidth: '520px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
};
const label = { display: 'block', color: '#64748B', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', marginTop: '14px' };
const input = { width: '100%', boxSizing: 'border-box', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '8px 10px', fontSize: '14px' };
const primaryBtn = { background: '#2563EB', color: '#fff', border: 'none', borderRadius: '6px', padding: '10px 16px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' };
const secondaryBtn = { background: '#fff', color: '#2563EB', border: '1px solid #2563EB', borderRadius: '6px', padding: '10px 16px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' };

export default function NewQuote() {
  const navigate = useNavigate();
  const { createQuote } = useApp();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type: 'AUTO', state: 'TX', premium: '', coverage: '', deductible: '',
    effective: '2026-07-17', expiry: '2027-07-17'
  });

  const set = (k, v) => setForm({ ...form, [k]: v });

  const validateStep2 = () => {
    const premium = Number(form.premium);
    const coverage = Number(form.coverage);
    const deductible = Number(form.deductible);
    if (!(premium > 0)) return 'Premium must be greater than 0.';
    const min = stateMins[form.state]?.[form.type];
    if (min && premium < min) return `Premium must be at least $${min} for ${form.type} in ${form.state}.`;
    if (!(coverage > 0) || coverage > 5000000) return 'Coverage must be greater than 0 and at most $5,000,000.';
    if (!(deductible < coverage)) return 'Deductible must be less than coverage.';
    return '';
  };

  const next = () => {
    if (step === 2) {
      const err = validateStep2();
      if (err) { setError(err); return; }
    }
    setError('');
    setStep(step + 1);
  };
  const back = () => { setError(''); setStep(step - 1); };

  const submit = () => {
    const id = createQuote({
      type: form.type, state: form.state,
      premium: Number(form.premium), coverage: Number(form.coverage),
      deductible: Number(form.deductible), effective: form.effective, expiry: form.expiry
    });
    navigate(`/customer/policies/${id}`);
  };

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>New Quote</h1>
      <p style={{ color: '#64748B' }}>Step {step} of 3</p>
      <div style={card}>
        {step === 1 && (
          <>
            <label style={label}>Line of Business</label>
            <select style={input} value={form.type} onChange={e => set('type', e.target.value)}>
              <option value="AUTO">AUTO</option>
              <option value="HOME">HOME</option>
            </select>
            <label style={label}>State</label>
            <select style={input} value={form.state} onChange={e => set('state', e.target.value)}>
              <option value="TX">TX</option>
              <option value="CA">CA</option>
              <option value="NY">NY</option>
              <option value="FL">FL</option>
            </select>
          </>
        )}
        {step === 2 && (
          <>
            <label style={label}>Annual Premium ($)</label>
            <input style={input} type="number" value={form.premium} onChange={e => set('premium', e.target.value)} />
            <label style={label}>Coverage Limit ($)</label>
            <input style={input} type="number" value={form.coverage} onChange={e => set('coverage', e.target.value)} />
            <label style={label}>Deductible ($)</label>
            <input style={input} type="number" value={form.deductible} onChange={e => set('deductible', e.target.value)} />
          </>
        )}
        {step === 3 && (
          <div style={{ color: '#1E293B', fontSize: '14px', lineHeight: 1.8 }}>
            <div><strong>Type:</strong> {form.type}</div>
            <div><strong>State:</strong> {form.state}</div>
            <div><strong>Premium:</strong> ${form.premium}</div>
            <div><strong>Coverage:</strong> ${form.coverage}</div>
            <div><strong>Deductible:</strong> ${form.deductible}</div>
            <div><strong>Effective:</strong> {form.effective}</div>
            <div><strong>Expiry:</strong> {form.expiry}</div>
          </div>
        )}

        {error && <p style={{ color: '#DC2626', fontSize: '14px', marginTop: '14px' }}>{error}</p>}

        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          {step > 1 && <button style={secondaryBtn} onClick={back}>Back</button>}
          {step < 3 && <button style={primaryBtn} onClick={next}>Next</button>}
          {step === 3 && <button style={primaryBtn} onClick={submit}>Create Quote</button>}
        </div>
      </div>
    </div>
  );
}
