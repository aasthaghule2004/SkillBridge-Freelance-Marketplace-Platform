import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CalendarDays, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import Card from '../components/ui/Card';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function JobDetail() {
  const { id }   = useParams();
  const navigate  = useNavigate();
  const { user, isFreelancer } = useAuth();
  const { success, error: toastError } = useToast();
  const [job, setJob]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm]   = useState({ intro: '', price: '', timeline: '', portfolio_url: '' });
  const [submitting, setSub] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((r) => setJob(r.data.job || r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSub(true);
    try {
      await api.post('/proposals', { ...form, job_id: Number(id), freelancer_id: user.id, price: Number(form.price) });
      success('Proposal sent!');
      navigate('/proposals');
    } catch (err) {
      toastError(err.response?.data?.message || 'Failed');
    } finally { setSub(false); }
  };

  if (loading) return <PageSpinner />;
  if (!job) return <div className="text-center py-20 text-surface-400">Job not found</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <button onClick={() => navigate(-1)} className="btn-ghost"><ArrowLeft size={16} /> Back</button>

      <Card hover={false}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2"><Badge status={job.status} /><span className="text-xs text-surface-500">Posted by {job.client_name}</span></div>
            <h1 className="text-2xl font-bold text-surface-50">{job.title}</h1>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-brand-400">{money(job.budget)}</p>
            <div className="flex items-center gap-1 text-xs text-surface-400 justify-end mt-1"><CalendarDays size={12} />{job.timeline}</div>
          </div>
        </div>
        <p className="text-surface-300 leading-relaxed mb-5">{job.description}</p>
        <div className="flex flex-wrap gap-2">
          {(job.skills || []).map((s) => <span key={s} className="skill-chip">{s}</span>)}
        </div>
      </Card>

      {isFreelancer && (
        <Card hover={false}>
          <h2 className="font-semibold text-surface-100 mb-4">Submit Your Proposal</h2>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="form-group">
              <label className="label-text">Cover Letter *</label>
              <textarea value={form.intro} onChange={(e) => setForm({ ...form, intro: e.target.value })} rows={5} required className="input-field resize-none" placeholder="Why are you the best fit?" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="label-text">Bid (₹) *</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="input-field" placeholder={job.budget} />
              </div>
              <div className="form-group">
                <label className="label-text">Timeline *</label>
                <input value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} required className="input-field" placeholder={job.timeline} />
              </div>
            </div>
            <div className="form-group">
              <label className="label-text">Portfolio URL</label>
              <input type="url" value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} className="input-field" placeholder="https://yourportfolio.com" />
            </div>
            <Button type="submit" loading={submitting} className="w-full justify-center">Send Proposal</Button>
          </form>
        </Card>
      )}
    </div>
  );
}
