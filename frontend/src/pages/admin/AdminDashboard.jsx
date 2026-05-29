import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Briefcase, FileCheck2, CreditCard, TrendingUp } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import Card from '../../components/ui/Card';
import { PageSpinner } from '../../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/dashboard?user_id=${user.id}`).then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  const totalRevenue = (data?.transactions || []).filter((t) => t.type === 'payment_release').reduce((s, t) => s + Number(t.amount) * 0.1, 0);

  const stats = [
    { icon: Users,      label: 'Total Users',      value: data?.users?.length        || 0, color: 'text-brand-400' },
    { icon: Briefcase,  label: 'Total Jobs',        value: data?.jobs?.length         || 0, color: 'text-blue-400'  },
    { icon: FileCheck2, label: 'Contracts',         value: data?.contracts?.length    || 0, color: 'text-violet-400'},
    { icon: CreditCard, label: 'Platform Revenue',  value: money(totalRevenue),             color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Platform overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <Card key={label} className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-surface-700 flex items-center justify-center ${color}`}><Icon size={20} /></div>
            <div><p className="text-xl font-bold text-surface-50">{value}</p><p className="text-xs text-surface-400">{label}</p></div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title !mb-0">Recent Users</h2>
            <Link to="/admin/users" className="text-sm text-brand-400 hover:text-brand-300">View all →</Link>
          </div>
          {(data?.users || []).slice(0, 6).map((u) => (
            <div key={u.id} className="flex items-center gap-3 py-2 border-b border-surface-700/30 last:border-0">
              <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {u.name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-100 truncate">{u.name}</p>
                <p className="text-xs text-surface-400">{u.email}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${u.role === 'admin' ? 'bg-red-500/15 text-red-400' : u.role === 'client' ? 'bg-brand-500/15 text-brand-400' : 'bg-blue-500/15 text-blue-400'}`}>{u.role}</span>
            </div>
          ))}
        </Card>

        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title !mb-0">Recent Jobs</h2>
            <Link to="/admin/jobs" className="text-sm text-brand-400 hover:text-brand-300">View all →</Link>
          </div>
          {(data?.jobs || []).slice(0, 6).map((j) => (
            <div key={j.id} className="flex items-center gap-3 py-2 border-b border-surface-700/30 last:border-0">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-100 truncate">{j.title}</p>
                <p className="text-xs text-surface-400">{j.client_name} · {money(j.budget)}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${j.status === 'open' ? 'bg-brand-500/15 text-brand-400' : 'bg-surface-700 text-surface-400'}`}>{j.status}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
