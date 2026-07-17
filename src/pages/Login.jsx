import { useNavigate } from 'react-router-dom';
import {
  UserCircleIcon,
  BriefcaseIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();

  function handleLogin(userId) {
    const user = login(userId);
    if (!user) return;
    navigate(user.role === 'agent' ? '/agent/dashboard' : '/customer/dashboard');
  }

  return (
    <div className="login-page">
      <div className="login-header">
        <h1>
          <ShieldCheckIcon
            style={{ width: 36, height: 36, verticalAlign: 'middle' }}
          />{' '}
          ClearShield Insurance
        </h1>
        <p>Property &amp; Casualty Customer and Agent Portal</p>
      </div>

      <div className="login-cards">
        <div className="login-card">
          <UserCircleIcon className="login-card-icon" />
          <div className="login-brand">Customer Login</div>
          <h3>Manage your policies</h3>
          <p className="text-muted">
            View policies, request quotes, and file claims.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => handleLogin('C001')}
          >
            Login as Alice Johnson
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => handleLogin('C002')}
          >
            Login as Bob Smith
          </button>
        </div>

        <div className="login-card">
          <BriefcaseIcon className="login-card-icon" />
          <div className="login-brand">Agent Login</div>
          <h3>Agent portal</h3>
          <p className="text-muted">
            Bind quotes, review claims, and track metrics.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => handleLogin('A001')}
          >
            Login as Sarah Williams (Agent)
          </button>
        </div>
      </div>
    </div>
  );
}
