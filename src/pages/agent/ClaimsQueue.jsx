import { useApp } from '../../context/AppContext';
import StatusBadge from '../../components/StatusBadge';

const wrap = { padding: '24px', background: '#F8FAFC', minHeight: '100vh' };
const card = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: '12px',
  padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: '16px'
};
const btn = (bg) => ({ background: bg, color: '#fff', border: 'none', borderRadius: '6px', padding: '8px 14px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', marginRight: '8px' });

const order = { FNOL: 0, UNDER_REVIEW: 1, APPROVED: 2, REJECTED: 3, CLOSED: 4 };

export default function ClaimsQueue() {
  const { claims, updateClaimStatus } = useApp();

  const sorted = [...claims].sort((a, b) => (order[a.status] ?? 99) - (order[b.status] ?? 99));

  return (
    <div style={wrap}>
      <h1 style={{ color: '#1E3A5F', fontWeight: 600 }}>Claims Queue</h1>
      {sorted.map(c => (
        <div key={c.id} style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: '#1E293B' }}>{c.id} · {c.policyId}</strong>
            <StatusBadge status={c.status} />
          </div>
          <div style={{ color: '#64748B', fontSize: '14px', marginTop: '10px', lineHeight: 1.7 }}>
            <div>{c.description}</div>
            <div>Amount: ${c.amount.toLocaleString()} · Deductible: ${c.deductible.toLocaleString()}</div>
            <div>Payout: ${c.payout.toLocaleString()} · Loss Date: {c.lossDate}</div>
          </div>
          <div style={{ marginTop: '14px' }}>
            {c.status === 'FNOL' && (
              <button style={btn('#2563EB')} onClick={() => updateClaimStatus(c.id, 'UNDER_REVIEW')}>Start Review</button>
            )}
            {c.status === 'UNDER_REVIEW' && (
              <>
                <button style={btn('#059669')} onClick={() => updateClaimStatus(c.id, 'APPROVED')}>Approve</button>
                <button style={btn('#DC2626')} onClick={() => updateClaimStatus(c.id, 'REJECTED')}>Reject</button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
