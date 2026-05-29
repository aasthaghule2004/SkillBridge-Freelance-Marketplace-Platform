import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function Proposals() {
  const { user, isClient } = useAuth();
  const { success, error: toastError } = useToast();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [hiring, setHiring]       = useState(null);

  const load = () => {
    api.get(`/dashboard?user_id=${user.id}`).then((r) => setProposals(r.data.proposals || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const hire = async (proposalId) => {
    setHiring(proposalId);
    try {
      await api.post('/hire', { proposal_id: proposalId });
      success('Freelancer hired! Escrow funded and contract created.');
      load();
    } catch (err) {
      toastError(err.response?.data?.message || 'Failed to hire');
    } finally { setHiring(null); }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">{isClient ? 'Incoming Proposals' : 'My Proposals'}</h1>
        <p className="page-subtitle">{proposals.length} proposal{proposals.length !== 1 ? 's' : ''}</p>
      </div>

      {proposals.length === 0 && (
        <div className="text-center py-20 text-surface-500">
          <p className="text-lg">No proposals yet.</p>
          <p className="text-sm mt-1">{isClient ? 'Post a job to start receiving proposals.' : 'Browse jobs and send your first proposal.'}</p>
        </div>
      )}

      <div className="space-y-4">
        {proposals.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className="flex items-start gap-4">
                <Avatar name={isClient ? p.freelancer_name : p.job_title} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge status={p.status} />
                    <span className="text-xs text-surface-500">{isClient ? p.freelancer_name : `Job: ${p.job_title}`}</span>
                  </div>
                  <h3 className="font-semibold text-surface-100 mb-2">{isClient ? p.job_title : p.job_title}</h3>
                  <p className="text-sm text-surface-300 line-clamp-3">{p.intro}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-sm font-bold text-brand-400">{money(p.price)}</span>
                    <span className="text-xs text-surface-400">⏱ {p.timeline}</span>
                    {p.portfolio_url && <a href={p.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline">Portfolio →</a>}
                  </div>
                </div>
                {isClient && p.status === 'submitted' && (
                  <Button
                    onClick={() => hire(p.id)}
                    loading={hiring === p.id}
                    className="flex-shrink-0"
                  >
                    Hire Freelancer
                  </Button>
                )}
                {isClient && p.status === 'accepted' && (
                  <span className="text-xs text-brand-400 font-medium bg-brand-500/10 px-3 py-1.5 rounded-lg border border-brand-500/20">Hired ✓</span>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
