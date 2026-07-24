import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const page = { minHeight:'100vh', background:'#F8FAFC', padding:'24px' };
const card = { background:'#FFFFFF', border:'1px solid #E2E8F0', borderRadius:'12px', padding:'20px' };
const th = { textAlign:'left', color:'#64748B', fontSize:'12px', fontWeight:500,
  textTransform:'uppercase', letterSpacing:'0.05em', padding:'8px' };
const td = { color:'#1E293B', fontSize:'14px', padding:'8px', borderTop:'1px solid #E2E8F0' };
const button = { background:'#2563EB', color:'#FFFFFF', border:'none', borderRadius:'6px',
  padding:'6px 12px', fontSize:'13px', fontWeight:600, cursor:'pointer' };
const secondary = { ...button, background:'#FFFFFF', color:'#2563EB',
  border:'1px solid #2563EB', marginTop:'16px', padding:'10px 16px' };

export default function AllPolicies() {
  const { policies, users, bindPolicy } = useApp();
  const navigate = useNavigate();

  const bind = (policyId) => {
    if (window.confirm(`Bind ${policyId}? This makes the policy ACTIVE.`)) {
      bindPolicy(policyId);
    }
  };

  return (
    <div style={page}>
      <h1 style={{color:'#1E3A5F', fontWeight:600}}>All Policies</h1>
      <div style={card}>
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead>
            <tr>
              <th style={th}>Policy</th>
              <th style={th}>Customer</th>
              <th style={th}>Type</th>
              <th style={th}>State</th>
              <th style={th}>Premium</th>
              <th style={th}>Status</th>
              <th style={th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {policies.map(p => (
              <tr key={p.id}>
                <td style={td}>{p.id}</td>
                <td style={td}>{users.find(u => u.id === p.owner)?.name ?? p.owner}</td>
                <td style={td}>{p.type}</td>
                <td style={td}>{p.state}</td>
                <td style={td}>${p.premium}</td>
                <td style={td}><StatusBadge status={p.status} /></td>
                <td style={td}>
                  {p.status === 'QUOTE' && (
                    <button style={button} onClick={() => bind(p.id)}>Bind Policy</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button style={secondary} onClick={() => navigate('/agent/dashboard')}>Back to Dashboard</button>
    </div>
  );
}
