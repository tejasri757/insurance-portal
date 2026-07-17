import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useApp } from '../context/AppContext';

export default function Layout({ role }) {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  // Enforce role-based access: customers cannot access agent routes and vice versa.
  if (role && currentUser.role !== role) {
    const home =
      currentUser.role === 'agent' ? '/agent/dashboard' : '/customer/dashboard';
    return <Navigate to={home} replace />;
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Header />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
