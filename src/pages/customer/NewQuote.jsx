import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { stateMins } from '../../data/initialState';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'24px', maxWidth:'480px' };
const label = { display:'block', color:'#64748B', fontSize:'12px', fontWeight:500,
  textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'4px' };
const input = { width:'100%', border:'1px solid #E2E8F0', borderRadius:'6px',
  padding:'8px 10px', marginBottom:'16px', fontSize:'14px' };
const button = { background:'#2563EB', color:'#FFFFFF', border:'none', borderRadius:'6px',
  padding:'10px 16px', fontSize:'14px', fontWeight:600, cursor:'pointer', marginRight:'12px' };
const secondary = { ...button, background:'#FFFFFF', color:'#2563EB', border:'1px solid #2563EB' };

export default function NewQuote() {
  const { createQuote } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type:'AUTO', state:'TX', coverage:100000, deductible:1000, premium:850,
    effective:'2026-07-17', expiry:'2027-07-17'
  });

  const set = (field, value) => setForm({ ...form, [field]: value });

  const next = () => {
    setError('');
    if (step === 2) {
      const min = stateMins[form.state]?.[form.type];
      if (min && Number(form.premium) < min) {
        setError(`Premium must be at least $${min} for ${form.type} in ${form.state}.`);
        return;
      }
      if (Number(form.coverage) <= 0 || Number(form.coverage) > 5000000) {
        setError('Coverage must be greater than 0 and at most $5,000,000.');
        return;
      }
      if (Number(form.deductible) >= Number(form.coverage)) {
        setError('Deductible must be less than the coverage limit.');
        return;
      }
    }
    setStep(step + 1);
  };

  const submit = () => {
    const id = createQuote({
      type: form.type,
      state: form.state,
      coverage: Number(form.coverage),
      deductible: Number(form.deductible),
      premium: Number(form.premium),
      effective: form.effective,
      expiry: form.expiry
    });
    navigate(`/customer/policies/${id}`);
  };

  return (
    <div style={page}>
      <h1 style={{color:'#1E3A5F', fontWeight:600}}>New Quote — Step {step} of 3</h1>
      <div style={card}>
        {step === 1 && (
          <>
            <label style={label}>Coverage Type</label>
            <select style={input} value={form.type} onChange={e => set('type', e.target.value)}>
              <option>AUTO</option>
              <option>HOME</option>
            </select>
            <label style={label}>State</label>
            <select style={input} value={form.state} onChange={e => set('state', e.target.value)}>
              <option>TX</option><option>CA</option><option>NY</option><option>FL</option>
            </select>
          </>
        )}

        {step === 2 && (
          <>
            <label style={label}>Coverage Limit</label>
            <input style={input} type="number" value={form.coverage}
              onChange={e => set('coverage', e.target.value)} />
            <label style={label}>Deductible</label>
            <input style={input} type="number" value={form.deductible}
              onChange={e => set('deductible', e.target.value)} />
            <label style={label}>Annual Premium</label>
            <input style={input} type="number" value={form.premium}
              onChange={e => set('premium', e.target.value)} />
          </>
        )}

        {step === 3 && (
          <>
            <label style={label}>Effective Date</label>
            <input style={input} type="date" value={form.effective}
              onChange={e => set('effective', e.target.value)} />
            <label style={label}>Expiry Date</label>
            <input style={input} type="date" value={form.expiry}
              onChange={e => set('expiry', e.target.value)} />
            <p style={{color:'#64748B', fontSize:'14px'}}>
              {form.type} · {form.state} · Coverage ${form.coverage} · Deductible ${form.deductible} · Premium ${form.premium}
            </p>
          </>
        )}

        {error && <p style={{color:'#DC2626', fontSize:'14px'}}>{error}</p>}

        <div style={{marginTop:'8px'}}>
          {step > 1 && <button style={secondary} onClick={() => { setError(''); setStep(step - 1); }}>Back</button>}
          {step < 3 && <button style={button} onClick={next}>Next</button>}
          {step === 3 && <button style={button} onClick={submit}>Submit Quote</button>}
          <button style={secondary} onClick={() => navigate('/customer/dashboard')}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
