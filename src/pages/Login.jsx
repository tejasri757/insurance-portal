import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'48px 24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px',
  padding:'24px', flex:1, maxWidth:'360px', boxShadow:'0 1px 3px rgba(0,0,0,0.06)' };
const button = { display:'block', width:'100%', background:'#2563EB', color:'#FFFFFF',
  border:'none', borderRadius:'6px', padding:'10px 16px', fontSize:'14px',
  fontWeight:600, cursor:'pointer', marginBottom:'12px' };

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();

  const signIn = (userId, path) => {
    login(userId);
    navigate(path);
  };

  return (
    <div style={page}>
      <h1 style={{color:'#1E3A5F', fontWeight:600, textAlign:'center'}}>ClearShield Insurance</h1>
      <p style={{color:'#64748B', textAlign:'center', marginBottom:'32px'}}>
        Select a portal to sign in
      </p>
      <div style={{display:'flex', gap:'24px', justifyContent:'center', flexWrap:'wrap'}}>
        <div style={card}>
          <h2 style={{color:'#1E3A5F', fontWeight:600, marginTop:0}}>Customer Login</h2>
          <button style={button} onClick={() => signIn('C001', '/customer/dashboard')}>
            Alice Johnson (C001)
          </button>
          <button style={button} onClick={() => signIn('C002', '/customer/dashboard')}>
            Bob Smith (C002)
          </button>
        </div>
        <div style={card}>
          <h2 style={{color:'#1E3A5F', fontWeight:600, marginTop:0}}>Agent Login</h2>
          <button style={button} onClick={() => signIn('A001', '/agent/dashboard')}>
            Sarah Williams (A001)
          </button>
        </div>
      </div>
    </div>
  );
}
