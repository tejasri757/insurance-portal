import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', overflowX: 'auto'
};
const th = { textAlign: 'left', color: '#64748B', fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px', padding: '10px 12px', borderBottom: '1px solid #E2E8F0' };
const td = { color: '#1E293B', fontSize: '14px', padding: '10px 12px', borderBottom: '1px solid #F1F5F9' };
const bindBtn = { background: '#2563EB', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' };

export default function AllPolicies() {
  const { policies, bindPolicy } = useApp();

  const bind = (id) => {
    if (window.confirm(`Bind policy ${id}? This will make it ACTIVE.`)) {
      bindPolicy(id);
    }
  };

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>All Policies</h1>
      <div style={card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={th}>Policy</th>
              <th style={th}>Owner</th>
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
                <td style={td}>{p.owner}</td>
                <td style={td}>{p.type}</td>
                <td style={td}>{p.state}</td>
                <td style={td}>${p.premium}</td>
                <td style={td}><StatusBadge status={p.status} /></td>
                <td style={td}>
                  {p.status === 'QUOTE' && <button style={bindBtn} onClick={() => bind(p.id)}>Bind Policy</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
