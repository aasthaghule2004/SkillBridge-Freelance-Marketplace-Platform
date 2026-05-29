import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Upload } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function Contracts() {
  const { user, isClient, isFreelancer } = useAuth();
  const { success, error: toastError } = useToast();
  const [contracts, setContracts]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [submitModal, setSubmitModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [submission, setSubmission]   = useState('');
  const [review, setReview]           = useState({ rating: 5, comment: '' });
  const [working, setWorking]         = useState(false);

  const load = () => {
    api.get(`/dashboard?user_id=${user.id}`).then((r) => setContracts(r.data.contracts || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const submitWork = async () => {
    setWorking(true);
    try {
      await api.post(`/contracts/${submitModal.id}/submit`, { submission });
      success('Work submitted for client review!');
      setSubmitModal(null); setSubmission('');
      load();
    } catch (err) { toastError(err.response?.data?.message || 'Failed'); }
    finally { setWorking(false); }
  };

  const approveWork = async (contractId) => {
    setWorking(contractId);
    try {
      await api.post(`/contracts/${contractId}/approve`);
      success('Payment released to freelancer! 🎉');
      load();
    } catch (err) { toastError(err.response?.data?.message || 'Failed'); }
    finally { setWorking(null); }
  };

  const submitReview = async () => {
    setWorking(true);
    try {
      await api.post('/reviews', { contract_id: reviewModal.id, reviewer_id: user.id, reviewee_id: isClient ? reviewModal.freelancer_id : reviewModal.client_id, ...review, rating: Number(review.rating) });
      success('Review submitted!');
      setReviewModal(null); setReview({ rating: 5, comment: '' });
    } catch (err) { toastError(err.response?.data?.message || 'Failed'); }
    finally { setWorking(false); }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Contracts</h1>
        <p className="page-subtitle">{contracts.length} contract{contracts.length !== 1 ? 's' : ''}</p>
      </div>

      {contracts.length === 0 && (
        <div className="text-center py-20 text-surface-500">
          <p>No contracts yet.</p>
        </div>
      )}

      <div className="space-y-4">
        {contracts.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className="flex items-start gap-4">
                <Avatar name={isClient ? c.freelancer_name : c.client_name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge status={c.status} />
                    <span className="text-xs text-surface-500">Contract #{c.id}</span>
                  </div>
                  <h3 className="font-semibold text-surface-100 mb-1">{c.job_title}</h3>
                  <p className="text-xs text-surface-400">{isClient ? `Freelancer: ${c.freelancer_name}` : `Client: ${c.client_name}`}</p>
                  <p className="text-sm font-bold text-brand-400 mt-2">{money(c.amount)} in escrow</p>
                  {c.submission && (
                    <div className="mt-3 p-3 rounded-lg bg-surface-800/60 border border-surface-700/40">
                      <p className="text-xs font-medium text-surface-300 mb-1">📎 Submission</p>
                      <p className="text-sm text-surface-300">{c.submission}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {isFreelancer && ['escrow_funded', 'active'].includes(c.status) && (
                    <Button onClick={() => setSubmitModal(c)} variant="secondary">
                      <Upload size={15} /> Submit Work
                    </Button>
                  )}
                  {isClient && c.status === 'submitted' && (
                    <Button onClick={() => approveWork(c.id)} loading={working === c.id}>
                      <CheckCircle2 size={15} /> Approve & Pay
                    </Button>
                  )}
                  {c.status === 'paid' && (
                    <Button variant="ghost" onClick={() => setReviewModal(c)}>Leave Review ⭐</Button>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Submit Work Modal */}
      <Modal open={!!submitModal} onClose={() => setSubmitModal(null)} title="Submit Your Work">
        <div className="space-y-4">
          <div className="form-group">
            <label className="label-text">Delivery Note or Link</label>
            <textarea value={submission} onChange={(e) => setSubmission(e.target.value)} rows={5} className="input-field resize-none" placeholder="Describe what you've built, include links, GitHub repos, screenshots…" />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setSubmitModal(null)} className="flex-1 justify-center">Cancel</Button>
            <Button onClick={submitWork} loading={working} className="flex-1 justify-center">Submit</Button>
          </div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal open={!!reviewModal} onClose={() => setReviewModal(null)} title="Leave a Review">
        <div className="space-y-4">
          <div className="form-group">
            <label className="label-text">Rating (1–5)</label>
            <input type="number" min={1} max={5} value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })} className="input-field" />
          </div>
          <div className="form-group">
            <label className="label-text">Comment</label>
            <textarea value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} rows={4} className="input-field resize-none" placeholder="Share your experience…" />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setReviewModal(null)} className="flex-1 justify-center">Cancel</Button>
            <Button onClick={submitReview} loading={working} className="flex-1 justify-center">Submit Review</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
