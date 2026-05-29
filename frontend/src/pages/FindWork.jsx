import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, Bookmark, BookmarkCheck, CalendarDays, Clock, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { fetchJobs } from '../store/jobsSlice';
import { submitProposal } from '../store/proposalsSlice';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

const proposalSchema = z.object({
  intro:        z.string().min(30, 'Write at least 30 characters'),
  price:        z.coerce.number().min(1, 'Enter a bid amount'),
  timeline:     z.string().min(1, 'Required'),
  milestone:    z.string().optional(),
  portfolio_url:z.string().url('Enter a valid URL').or(z.literal('')).optional(),
});

export default function FindWork() {
  const dispatch = useDispatch();
  const { user }  = useAuth();
  const { success, error: toastError } = useToast();
  const { list: jobs, loading } = useSelector((s) => s.jobs);

  const [q, setQ]           = useState('');
  const [budgetFilter, setBF] = useState('all');
  const [savedIds, setSaved]  = useState([]);
  const [selectedJob, setJob] = useState(null);
  const [submitting, setSub]  = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({ resolver: zodResolver(proposalSchema) });

  useEffect(() => { dispatch(fetchJobs({ status: 'open' })); }, [dispatch]);

  const filtered = jobs.filter((j) => {
    const match = `${j.title} ${j.description} ${(j.skills || []).join(' ')}`.toLowerCase().includes(q.toLowerCase());
    const budgetOk = budgetFilter === 'all'
      || (budgetFilter === 'low'  && j.budget < 15000)
      || (budgetFilter === 'mid'  && j.budget >= 15000 && j.budget < 50000)
      || (budgetFilter === 'high' && j.budget >= 50000);
    return match && budgetOk;
  });

  const selectJob = (job) => {
    setJob(job);
    reset();
    setValue('price', job.budget);
    setValue('timeline', job.timeline);
    setValue('milestone', `Deliver ${job.title}`);
  };

  const onSubmitProposal = async (values) => {
    setSub(true);
    const res = await dispatch(submitProposal({ ...values, job_id: selectedJob.id, freelancer_id: user.id }));
    setSub(false);
    if (submitProposal.fulfilled.match(res)) {
      success('Proposal sent to the client!');
      setJob(null);
    } else {
      toastError(res.payload || 'Failed to send proposal');
    }
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Find Work</h1>
        <p className="page-subtitle">{filtered.length} open jobs matching your skills</p>
      </div>

      {/* Search + Filters */}
      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs, skills…" className="input-field pl-9" />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-surface-400" />
          {['all', 'low', 'mid', 'high'].map((b) => (
            <button key={b} onClick={() => setBF(b)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${budgetFilter === b ? 'bg-brand-500 text-white' : 'bg-surface-700 text-surface-400 hover:bg-surface-600'}`}>
              {b === 'all' ? 'All' : b === 'low' ? '<₹15k' : b === 'mid' ? '₹15k-50k' : '>₹50k'}
            </button>
          ))}
        </div>
      </div>

      {/* Job Cards */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="text-center py-20 text-surface-500">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p>No jobs found. Try adjusting your filters.</p>
          </div>
        )}
        {filtered.map((job) => {
          const saved = savedIds.includes(job.id);
          return (
            <motion.div key={job.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -2 }}>
              <Card className="cursor-pointer" onClick={() => selectJob(job)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge status={job.status} />
                      <span className="text-xs text-surface-500">{job.client_name}</span>
                    </div>
                    <h2 className="text-base font-semibold text-surface-50 mb-2 hover:text-brand-400 transition-colors">{job.title}</h2>
                    <p className="text-sm text-surface-400 line-clamp-2 mb-3">{job.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(job.skills || []).map((s) => <span key={s} className="skill-chip">{s}</span>)}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold text-brand-400">{money(job.budget)}</p>
                    <div className="flex items-center gap-1 text-xs text-surface-500 justify-end mt-1">
                      <CalendarDays size={12} /> {job.timeline}
                    </div>
                    <p className="text-xs text-surface-500 mt-1">{job.proposal_count || 0} proposals</p>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSaved((s) => saved ? s.filter((id) => id !== job.id) : [...s, job.id]); }}
                      className={`mt-2 flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-colors ml-auto ${saved ? 'text-brand-400 bg-brand-500/10' : 'text-surface-500 hover:text-surface-300'}`}
                    >
                      {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />} {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Proposal Modal */}
      <Modal open={!!selectedJob} onClose={() => setJob(null)} title="Send Proposal" size="lg">
        {selectedJob && (
          <div>
            <div className="p-4 rounded-xl bg-surface-800/60 border border-surface-700/40 mb-5">
              <h3 className="font-semibold text-surface-100">{selectedJob.title}</h3>
              <p className="text-sm text-surface-400 mt-1">Budget: {money(selectedJob.budget)} · {selectedJob.timeline}</p>
            </div>
            <form onSubmit={handleSubmit(onSubmitProposal)} className="space-y-4">
              <div className="form-group">
                <label className="label-text">Cover Letter *</label>
                <textarea {...register('intro')} rows={5} placeholder="Why are you the best fit? Highlight relevant experience…" className={`input-field resize-none ${errors.intro ? 'border-red-500' : ''}`} />
                {errors.intro && <p className="text-xs text-red-400">{errors.intro.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="label-text">Bid Amount (₹) *</label>
                  <input {...register('price')} type="number" className={`input-field ${errors.price ? 'border-red-500' : ''}`} />
                  {errors.price && <p className="text-xs text-red-400">{errors.price.message}</p>}
                </div>
                <div className="form-group">
                  <label className="label-text">Timeline *</label>
                  <input {...register('timeline')} placeholder="7 days" className={`input-field ${errors.timeline ? 'border-red-500' : ''}`} />
                  {errors.timeline && <p className="text-xs text-red-400">{errors.timeline.message}</p>}
                </div>
              </div>
              <div className="form-group">
                <label className="label-text">Milestone Description</label>
                <input {...register('milestone')} className="input-field" />
              </div>
              <div className="form-group">
                <label className="label-text">Portfolio URL</label>
                <input {...register('portfolio_url')} type="url" placeholder="https://yourportfolio.com" className="input-field" />
                {errors.portfolio_url && <p className="text-xs text-red-400">{errors.portfolio_url.message}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="secondary" type="button" onClick={() => setJob(null)} className="flex-1 justify-center">Cancel</Button>
                <Button type="submit" loading={submitting} className="flex-1 justify-center">Send Proposal</Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
