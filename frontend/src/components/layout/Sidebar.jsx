import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard, Briefcase, FileText, FileCheck2,
  MessageSquare, CreditCard, User, Search, Settings,
  Shield, Users, PlusCircle,
} from 'lucide-react';

const clientNav = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/post-job',   icon: PlusCircle,      label: 'Post a Job' },
  { to: '/proposals',  icon: FileText,         label: 'Proposals' },
  { to: '/contracts',  icon: FileCheck2,       label: 'Contracts' },
  { to: '/messages',   icon: MessageSquare,    label: 'Messages' },
  { to: '/payments',   icon: CreditCard,       label: 'Payments' },
  { to: '/search',     icon: Search,           label: 'Find Talent' },
];

const freelancerNav = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/find-work',  icon: Briefcase,       label: 'Find Work' },
  { to: '/proposals',  icon: FileText,        label: 'My Proposals' },
  { to: '/contracts',  icon: FileCheck2,      label: 'My Contracts' },
  { to: '/messages',   icon: MessageSquare,   label: 'Messages' },
  { to: '/payments',   icon: CreditCard,      label: 'Earnings' },
  { to: '/search',     icon: Search,          label: 'Search' },
];

const adminNav = [
  { to: '/admin',         icon: Shield,    label: 'Admin Dashboard' },
  { to: '/admin/users',   icon: Users,     label: 'Users' },
  { to: '/admin/jobs',    icon: Briefcase, label: 'Jobs' },
  { to: '/dashboard',     icon: LayoutDashboard, label: 'Marketplace' },
  { to: '/payments',      icon: CreditCard, label: 'Payments' },
];

export default function Sidebar() {
  const { user } = useAuth();
  const nav = user?.role === 'admin' ? adminNav : user?.role === 'client' ? clientNav : freelancerNav;

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 glass border-r border-surface-700/50 flex flex-col py-4 px-3 overflow-y-auto hidden lg:flex">
      {/* Role badge */}
      <div className="px-3 mb-4">
        <div className="flex items-center gap-2 p-3 rounded-xl bg-surface-800/60 border border-surface-700/40">
          <div className="w-2 h-2 rounded-full bg-brand-500 shadow-glow animate-pulse-slow" />
          <span className="text-xs font-medium text-surface-400 capitalize">{user?.role} Account</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard' || to === '/admin'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom links */}
      <div className="pt-4 border-t border-surface-700/50 space-y-1">
        <NavLink to={`/profile/${user?.id}`} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <User size={18} /> <span>Profile</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} /> <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
}
