import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase, FileText, FileCheck2, Bell, CreditCard,
  TrendingUp, ArrowRight, Clock, DollarSign, Star,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function Dashboard() {
  const { user, isClient, isFreelancer, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get(`/dashboard?user_id=${user.id}`)
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <PageSpinner />;

  const stats = isClient
    ? [
        { icon: Briefcase,  label: 'Posted Jobs',    value: data?.jobs?.length       || 0, color: 'text-brand-400' },
        { icon: FileText,   label: 'Proposals',      value: data?.proposals?.length  || 0, color: 'text-blue-400'  },
        { icon: FileCheck2, label: 'Active Contracts',value: data?.contracts?.length || 0, color: 'text-violet-400'},
        { icon: Bell,       label: 'Notifications',  value: data?.notifications?.length || 0, color: 'text-amber-400' },
      ]
    : isFreelancer
    ? [
        { icon: FileText,   label: 'Proposals Sent', value: data?.proposals?.length  || 0, color: 'text-blue-400'  },
        { icon: FileCheck2, label: 'Active Contracts',value: data?.contracts?.length || 0, color: 'text-brand-400' },
        { icon: Star,       label: 'Rating',         value: user.rating || '5.0',           color: 'text-amber-400' },
        { icon: CreditCard, label: 'Earnings',       value: money(data?.transactions?.filter((t) => t.type === 'payment_release').reduce((s, t) => s + Number(t.amount), 0)), color: 'text-violet-400' },
      ]
    : [
        { icon: Briefcase,  label: 'Total Jobs',    value: data?.jobs?.length        || 0, color: 'text-brand-400' },
        { icon: FileText,   label: 'Total Proposals',value: data?.proposals?.length  || 0, color: 'text-blue-400'  },
        { icon: FileCheck2, label: 'Contracts',     value: data?.contracts?.length   || 0, color: 'text-violet-400'},
        { icon: CreditCard, label: 'Transactions',  value: data?.transactions?.length|| 0, color: 'text-amber-400' },
      ];

  const recentContracts = (data?.contracts || []).slice(0, 3);
  const recentNotifs    = (data?.notifications || []).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="page-subtitle capitalize">{user?.role} Dashboard</p>
      </div>

      {/* Workflow strip */}
      <div className="glass-card p-5">
        <div className="grid grid-cols-4 gap-2 text-center">
          {['Post Job', 'Proposals', 'Hire & Escrow', 'Approve & Pay'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className="flex-1 text-center">
                <div className="w-8 h-8 rounded-full bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400 font-bold text-sm mx-auto mb-1">{i + 1}</div>
                <p className="text-xs text-surface-400 font-medium">{step}</p>
              </div>
              {i < 3 && <ArrowRight size={14} className="text-surface-600 flex-shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Card className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl bg-surface-700 flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-xl font-bold text-surface-50">{value}</p>
                <p className="text-xs text-surface-400">{label}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Contracts */}
        <div className="lg:col-span-2">
          <Card hover={false}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title !mb-0">Active Contracts</h2>
              <Link to="/contracts" className="text-sm text-brand-400 hover:text-brand-300 font-medium">View all →</Link>
            </div>
            {recentContracts.length === 0 && (
              <div className="text-center py-8 text-surface-500">
                <FileCheck2 size={36} className="mx-auto mb-3 opacity-40" />
                <p className="text-sm">No active contracts yet</p>
                <Link to={isClient ? '/post-job' : '/find-work'} className="btn-primary mt-3 text-xs inline-flex">
                  {isClient ? 'Post a Job' : 'Find Work'}
                </Link>
              </div>
            )}
            <div className="space-y-3">
              {recentContracts.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 border border-surface-700/40 hover:border-surface-600/60 transition-colors cursor-pointer" onClick={() => navigate('/contracts')}>
                  <Avatar name={isClient ? c.freelancer_name : c.client_name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-100 truncate">{c.job_title}</p>
                    <p className="text-xs text-surface-400">{isClient ? c.freelancer_name : c.client_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-brand-400">{money(c.amount)}</p>
                    <Badge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Notifications */}
        <div>
          <Card hover={false}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title !mb-0">Notifications</h2>
            </div>
            {recentNotifs.length === 0 && <p className="text-sm text-surface-500 text-center py-4">No notifications</p>}
            <div className="space-y-2">
              {recentNotifs.map((n) => (
                <div key={n.id} className={`p-3 rounded-xl border transition-colors ${!n.read_at ? 'bg-brand-500/5 border-brand-500/20' : 'bg-surface-800/30 border-surface-700/30'}`}>
                  <p className="text-sm font-medium text-surface-100">{n.title}</p>
                  <p className="text-xs text-surface-400 mt-0.5 line-clamp-2">{n.body}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <Card hover={false}>
        <h2 className="section-title">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {isClient && <>
            <Link to="/post-job"  className="btn-primary">Post a Job</Link>
            <Link to="/proposals" className="btn-secondary">View Proposals</Link>
            <Link to="/search"    className="btn-secondary">Find Freelancers</Link>
          </>}
          {isFreelancer && <>
            <Link to="/find-work" className="btn-primary">Browse Jobs</Link>
            <Link to="/contracts" className="btn-secondary">Submit Work</Link>
            <Link to="/messages"  className="btn-secondary">Messages</Link>
          </>}
          {isAdmin && <>
            <Link to="/admin/users" className="btn-primary">Manage Users</Link>
            <Link to="/admin/jobs"  className="btn-secondary">Moderate Jobs</Link>
          </>}
        </div>
      </Card>
    </div>
  );
}
