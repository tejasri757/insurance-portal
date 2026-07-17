import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  DocumentPlusIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  QueueListIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { useApp } from '../context/AppContext';

const CUSTOMER_LINKS = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: HomeIcon },
  { to: '/customer/quote', label: 'New Quote', icon: DocumentPlusIcon },
  { to: '/customer/policies', label: 'My Policies', icon: DocumentTextIcon },
  { to: '/customer/claims', label: 'My Claims', icon: ClipboardDocumentListIcon },
];

const AGENT_LINKS = [
  { to: '/agent/dashboard', label: 'Dashboard', icon: ChartBarIcon },
  { to: '/agent/policies', label: 'All Policies', icon: DocumentTextIcon },
  { to: '/agent/claims', label: 'Claims Queue', icon: QueueListIcon },
];

export default function Sidebar() {
  const { currentUser } = useApp();
  if (!currentUser) return null;
  const isAgent = currentUser.role === 'agent';
  const links = isAgent ? AGENT_LINKS : CUSTOMER_LINKS;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <ShieldCheckIcon className="sidebar-icon" />
        ClearShield
      </div>
      <div className="sidebar-portal-label">
        {isAgent ? 'Agent Portal' : 'Customer Portal'}
      </div>
      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            <Icon className="sidebar-icon" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
