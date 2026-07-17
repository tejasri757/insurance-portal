import { useNavigate } from 'react-router-dom';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useApp } from '../context/AppContext';

function initials(name) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function Header() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  if (!currentUser) return null;

  const isAgent = currentUser.role === 'agent';

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="header">
      <div className="header-portal-type">
        {isAgent ? 'Agent Portal' : 'Customer Portal'}
      </div>
      <div className="header-user">
        <div className="avatar">{initials(currentUser.name)}</div>
        <div>
          <div className="header-user-name">{currentUser.name}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {currentUser.id} · {isAgent ? 'Agent' : 'Customer'}
          </div>
        </div>
        <button className="btn btn-ghost" onClick={handleLogout}>
          <ArrowRightOnRectangleIcon className="sidebar-icon" />
          Logout
        </button>
      </div>
    </header>
  );
}
