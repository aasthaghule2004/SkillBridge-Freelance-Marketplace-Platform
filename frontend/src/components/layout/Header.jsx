import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Bell, Search, LogOut, Settings, ChevronDown, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { fetchNotifications, markAllRead } from '../../store/notificationsSlice';
import { useSelector } from 'react-redux';
import Avatar from '../ui/Avatar';

export default function Header() {
  const { user, logout } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const notifications = useSelector((s) => s.notifications.list);
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const unread = notifications.filter((n) => !n.read_at).length;

  useEffect(() => {
    if (user) dispatch(fetchNotifications());
    const id = setInterval(() => { if (user) dispatch(fetchNotifications()); }, 30000);
    return () => clearInterval(id);
  }, [user, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) navigate(`/search?q=${encodeURIComponent(searchQ)}`);
  };

  const handleLogout = () => {
    logout();
    success('Logged out successfully');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 glass border-b border-surface-700/50 flex items-center px-4 gap-4">
      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-2.5 min-w-[200px]">
        <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow">
          <span className="text-white font-black text-sm">SB</span>
        </div>
        <span className="font-bold text-surface-50 text-lg tracking-tight">SkillBridge</span>
      </Link>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-xl">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search jobs, freelancers, skills…"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-800 border border-surface-700 text-sm text-surface-100 placeholder-surface-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
        </div>
      </form>

      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotif((s) => !s); setShowUser(false); dispatch(markAllRead()); }}
            className="relative p-2 rounded-xl text-surface-400 hover:text-surface-100 hover:bg-surface-700 transition-colors"
          >
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-brand-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 top-12 w-80 glass-card z-50 py-2 max-h-80 overflow-y-auto">
              <p className="text-xs font-semibold text-surface-400 uppercase px-4 py-2">Notifications</p>
              {notifications.length === 0 && <p className="text-sm text-surface-500 px-4 py-3">No notifications yet</p>}
              {notifications.slice(0, 10).map((n) => (
                <div key={n.id} className={`px-4 py-3 hover:bg-surface-700/40 cursor-pointer border-b border-surface-700/40 last:border-0 ${!n.read_at ? 'bg-brand-500/5' : ''}`}>
                  <p className="text-sm font-medium text-surface-100">{n.title}</p>
                  <p className="text-xs text-surface-400 mt-0.5 line-clamp-2">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => { setShowUser((s) => !s); setShowNotif(false); }}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-surface-700 transition-colors"
          >
            <Avatar name={user?.name || ''} size="sm" />
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-surface-100 leading-none">{user?.name?.split(' ')[0]}</p>
              <p className="text-xs text-surface-400 capitalize">{user?.role}</p>
            </div>
            <ChevronDown size={14} className="text-surface-400" />
          </button>
          {showUser && (
            <div className="absolute right-0 top-12 w-52 glass-card z-50 py-2">
              <Link to={`/profile/${user?.id}`} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-surface-300 hover:text-surface-100 hover:bg-surface-700/40" onClick={() => setShowUser(false)}>
                <User size={15} /> View Profile
              </Link>
              <Link to="/settings" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-surface-300 hover:text-surface-100 hover:bg-surface-700/40" onClick={() => setShowUser(false)}>
                <Settings size={15} /> Settings
              </Link>
              <div className="my-1 border-t border-surface-700" />
              <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-surface-700/40">
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
