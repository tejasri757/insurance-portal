const colors = {
  ACTIVE:{bg:'#DCFCE7',text:'#166534'},
  APPROVED:{bg:'#DCFCE7',text:'#166534'},
  QUOTE:{bg:'#DBEAFE',text:'#1E40AF'},
  FNOL:{bg:'#DBEAFE',text:'#1E40AF'},
  UNDER_REVIEW:{bg:'#FEF3C7',text:'#92400E'},
  CANCELLED:{bg:'#FEE2E2',text:'#991B1B'},
  REJECTED:{bg:'#FEE2E2',text:'#991B1B'},
  CLOSED:{bg:'#F1F5F9',text:'#475569'}
};

export default function StatusBadge({ status }) {
  const c = colors[status] || colors.CLOSED;
  return (
    <span style={{background:c.bg, color:c.text, padding:'2px 10px',
      borderRadius:'999px', fontSize:'12px', fontWeight:600}}>
      {status}
    </span>
  );
}
