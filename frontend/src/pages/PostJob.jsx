import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { createJob } from '../store/jobsSlice';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const schema = z.object({
  title:       z.string().min(10, 'Title must be at least 10 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  budget:      z.coerce.number().min(500, 'Minimum budget ₹500'),
  timeline:    z.string().min(1, 'Required'),
  skills:      z.string().min(1, 'Add at least one skill'),
});

export default function PostJob() {
  const dispatch = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const { success, error: toastError } = useToast();
  const loading = useSelector((s) => s.jobs.loading);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '', description: '', budget: '', timeline: '7 days', skills: '',
    },
  });

  const onSubmit = async (values) => {
    const skillsArr = values.skills.split(',').map((s) => s.trim()).filter(Boolean);
    const res = await dispatch(createJob({ ...values, budget: Number(values.budget), skills: skillsArr, client_id: user.id }));
    if (createJob.fulfilled.match(res)) {
      success('Job posted! Freelancers can now send proposals.');
      navigate('/proposals');
    } else {
      toastError(res.payload || 'Failed to post job');
    }
  };


  return (
    <div className="space-y-6 max-w-3xl">
      <div className="page-header">
        <h1 className="page-title">Post a Job</h1>
        <p className="page-subtitle">Describe your project to attract the best proposals</p>
      </div>

      <Card hover={false}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center">
            <Briefcase size={20} className="text-brand-400" />
          </div>
          <div>
            <h2 className="font-semibold text-surface-100">Job Details</h2>
            <p className="text-xs text-surface-400">Be as specific as possible to get better proposals</p>
          </div>
        </div>


        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="form-group">
            <label className="label-text">Job Title *</label>
            <input id="job-title" {...register('title')} placeholder="e.g. Build a marketplace website with React + Laravel" className={`input-field ${errors.title ? 'border-red-500' : ''}`} />
            {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
          </div>

          <div className="form-group">
            <label className="label-text">Description *</label>
            <textarea {...register('description')} rows={6} placeholder="Describe exactly what you need, including scope, deliverables, and any specific requirements…" className={`input-field resize-none ${errors.description ? 'border-red-500' : ''}`} />
            {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label-text">Budget (₹) *</label>
              <input {...register('budget')} type="number" placeholder="25000" className={`input-field ${errors.budget ? 'border-red-500' : ''}`} />
              {errors.budget && <p className="text-xs text-red-400">{errors.budget.message}</p>}
            </div>
            <div className="form-group">
              <label className="label-text">Timeline *</label>
              <select {...register('timeline')} className="input-field">
                {['1 day', '3 days', '7 days', '14 days', '1 month', '2 months', '3+ months'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              {errors.timeline && <p className="text-xs text-red-400">{errors.timeline.message}</p>}
            </div>
          </div>

          <div className="form-group">
            <label className="label-text">Required Skills * <span className="text-surface-500">(comma separated)</span></label>
            <input id="job-skills" {...register('skills')} placeholder="React, Laravel, API Integration, MySQL" className={`input-field ${errors.skills ? 'border-red-500' : ''}`} />
            {errors.skills && <p className="text-xs text-red-400">{errors.skills.message}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => navigate(-1)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" loading={loading} className="flex-2 justify-center">Post Job →</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
