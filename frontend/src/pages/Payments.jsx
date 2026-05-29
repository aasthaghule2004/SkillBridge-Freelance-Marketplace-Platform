import { useEffect, useState } from 'react';
import { CreditCard, TrendingUp, ArrowDownCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function Payments() {
  const { user, isFreelancer } = useAuth();
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/dashboard?user_id=${user.id}`).then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  const txs = data?.transactions || [];
  const totalReleased = txs.filter((t) => t.type === 'payment_release').reduce((s, t) => s + Number(t.amount), 0);
  const totalEscrow   = txs.filter((t) => t.type === 'escrow_hold').reduce((s, t) => s + Number(t.amount), 0);

  const stats = [
    { label: isFreelancer ? 'Total Earned' : 'Total Spent', value: money(isFreelancer ? totalReleased : totalEscrow), icon: CreditCard, color: 'text-brand-400' },
    { label: 'In Escrow',   value: money(totalEscrow - totalReleased > 0 ? totalEscrow - totalReleased : 0), icon: TrendingUp, color: 'text-amber-400' },
    { label: 'Transactions', value: txs.length, icon: ArrowDownCircle, color: 'text-blue-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">{isFreelancer ? 'Earnings' : 'Payments'}</h1>
        <p className="page-subtitle">Your financial overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-surface-700 flex items-center justify-center ${color}`}><Icon size={20} /></div>
            <div><p className="text-xl font-bold text-surface-50">{value}</p><p className="text-xs text-surface-400">{label}</p></div>
          </Card>
        ))}
      </div>

      <Card hover={false}>
        <h2 className="section-title">Transaction History</h2>
        {txs.length === 0 && <p className="text-surface-500 text-sm text-center py-8">No transactions yet. Complete a contract to get paid.</p>}
        <div className="space-y-3">
          {txs.map((t) => (
            <div key={t.id} className="flex items-center gap-4 p-3 rounded-xl bg-surface-800/50 border border-surface-700/30">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${t.type === 'payment_release' ? 'bg-brand-500/15 text-brand-400' : 'bg-amber-500/15 text-amber-400'}`}>
                {t.type === 'payment_release' ? <ArrowDownCircle size={18} /> : <TrendingUp size={18} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-surface-100 capitalize">{t.type.replaceAll('_', ' ')}</p>
                <p className="text-xs text-surface-400">Contract #{t.contract_id}</p>
              </div>
              <div className="text-right">
                <p className={`font-bold ${t.type === 'payment_release' ? 'text-brand-400' : 'text-surface-200'}`}>{money(t.amount)}</p>
                <Badge status={t.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
