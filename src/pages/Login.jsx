import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const page = {
  minHeight: '100vh', background: '#F8FAFC',
  display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center', padding: '24px'
};
const card = {
  background: '#FFFFFF', borderRadius: '12px',
  border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  padding: '28px', width: '320px'
};
const primaryBtn = {
  display: 'block', width: '100%', background: '#2563EB', color: '#fff',
  border: 'none', borderRadius: '6px', padding: '10px 14px',
  fontSize: '14px', fontWeight: 600, cursor: 'pointer', marginTop: '10px'
};

export default function Login() {
  const navigate = useNavigate();
  const { login } = useApp();

  const go = (userId, path) => {
    login(userId);
    navigate(path);
  };

  return (
    <div style={page}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 700, marginBottom: '4px' }}>
        ClearShield Insurance
      </h1>
      <p style={{ color: '#64748B', marginBottom: '28px' }}>
        Property &amp; Casualty Portal
      </p>
      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={card}>
          <h2 style={{ color: '#1E3A5F', fontWeight: 600, marginTop: 0 }}>Customer Login</h2>
          <p style={{ color: '#64748B', fontSize: '14px' }}>Sign in to manage your policies and claims.</p>
          <button style={primaryBtn} onClick={() => go('C001', '/customer/dashboard')}>
            Login as Alice Johnson (C001)
          </button>
          <button style={primaryBtn} onClick={() => go('C002', '/customer/dashboard')}>
            Login as Bob Smith (C002)
          </button>
        </div>
        <div style={card}>
          <h2 style={{ color: '#1E3A5F', fontWeight: 600, marginTop: 0 }}>Agent Login</h2>
          <p style={{ color: '#64748B', fontSize: '14px' }}>Sign in to review policies and adjudicate claims.</p>
          <button style={primaryBtn} onClick={() => go('A001', '/agent/dashboard')}>
            Login as Sarah Williams (A001)
          </button>
        </div>
      </div>
    </div>
  );
}
