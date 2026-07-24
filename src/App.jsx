import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Login from './pages/Login';
import CustomerDashboard from './pages/customer/Dashboard';
import NewQuote from './pages/customer/NewQuote';
import MyPolicies from './pages/customer/MyPolicies';
import PolicyDetail from './pages/customer/PolicyDetail';
import AgentDashboard from './pages/agent/Dashboard';
import AllPolicies from './pages/agent/AllPolicies';
import ClaimsQueue from './pages/agent/ClaimsQueue';

function Protected({ children }) {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  if (!currentUser) return <Navigate to="/login" replace />;

  const logoutBtn = {
    background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.5)',
    borderRadius: '6px', padding: '6px 12px', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
  };

  return (
    <>
      <header style={{
        background: '#1E3A5F', color: '#fff', padding: '12px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <strong>ClearShield Insurance</strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px' }}>
          <span>{currentUser.name} · {currentUser.role}</span>
          <button style={logoutBtn} onClick={() => { logout(); navigate('/login'); }}>Logout</button>
        </div>
      </header>
      {children}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          <Route path="/customer/dashboard" element={<Protected><CustomerDashboard /></Protected>} />
          <Route path="/customer/quote" element={<Protected><NewQuote /></Protected>} />
          <Route path="/customer/policies" element={<Protected><MyPolicies /></Protected>} />
          <Route path="/customer/policies/:id" element={<Protected><PolicyDetail /></Protected>} />

          <Route path="/agent/dashboard" element={<Protected><AgentDashboard /></Protected>} />
          <Route path="/agent/policies" element={<Protected><AllPolicies /></Protected>} />
          <Route path="/agent/claims" element={<Protected><ClaimsQueue /></Protected>} />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
