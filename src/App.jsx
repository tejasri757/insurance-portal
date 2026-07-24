import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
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
