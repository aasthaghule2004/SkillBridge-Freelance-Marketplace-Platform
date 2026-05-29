import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppLayout from './components/layout/AppLayout';
import Landing    from './pages/Landing';
import Login      from './pages/Login';
import Register   from './pages/Register';
import Dashboard  from './pages/Dashboard';
import FindWork   from './pages/FindWork';
import PostJob    from './pages/PostJob';
import JobDetail  from './pages/JobDetail';
import Proposals  from './pages/Proposals';
import Contracts  from './pages/Contracts';
import Messages   from './pages/Messages';
import Payments   from './pages/Payments';
import Profile    from './pages/Profile';
import Settings   from './pages/Settings';
import Search     from './pages/Search';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminJobs      from './pages/admin/AdminJobs';

function Protected({ children, roles }) {
  const { user } = useSelector((s) => s.auth);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function Guest({ children }) {
  const { user } = useSelector((s) => s.auth);
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login"    element={<Guest><Login /></Guest>} />
      <Route path="/register" element={<Guest><Register /></Guest>} />

      {/* Protected — inside layout shell */}
      <Route element={<Protected><AppLayout /></Protected>}>
        <Route path="/dashboard"  element={<Dashboard />} />
        <Route path="/find-work"  element={<Protected roles={['freelancer']}><FindWork /></Protected>} />
        <Route path="/post-job"   element={<Protected roles={['client']}><PostJob /></Protected>} />
        <Route path="/jobs/:id"   element={<JobDetail />} />
        <Route path="/proposals"  element={<Proposals />} />
        <Route path="/contracts"  element={<Contracts />} />
        <Route path="/messages"   element={<Messages />} />
        <Route path="/messages/:userId" element={<Messages />} />
        <Route path="/payments"   element={<Payments />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/settings"   element={<Settings />} />
        <Route path="/search"     element={<Search />} />

        {/* Admin */}
        <Route path="/admin"          element={<Protected roles={['admin']}><AdminDashboard /></Protected>} />
        <Route path="/admin/users"    element={<Protected roles={['admin']}><AdminUsers /></Protected>} />
        <Route path="/admin/jobs"     element={<Protected roles={['admin']}><AdminJobs /></Protected>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
