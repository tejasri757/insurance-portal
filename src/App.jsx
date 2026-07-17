import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import CustomerDashboard from './pages/customer/Dashboard';
import NewQuote from './pages/customer/NewQuote';
import MyPolicies from './pages/customer/MyPolicies';
import PolicyDetail from './pages/customer/PolicyDetail';
import MyClaims from './pages/customer/MyClaims';
import AgentDashboard from './pages/agent/Dashboard';
import AllPolicies from './pages/agent/AllPolicies';
import ClaimsQueue from './pages/agent/ClaimsQueue';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      <Route element={<Layout role="customer" />}>
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/quote" element={<NewQuote />} />
        <Route path="/customer/policies" element={<MyPolicies />} />
        <Route path="/customer/policies/:id" element={<PolicyDetail />} />
        <Route path="/customer/claims" element={<MyClaims />} />
      </Route>

      <Route element={<Layout role="agent" />}>
        <Route path="/agent/dashboard" element={<AgentDashboard />} />
        <Route path="/agent/policies" element={<AllPolicies />} />
        <Route path="/agent/claims" element={<ClaimsQueue />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
