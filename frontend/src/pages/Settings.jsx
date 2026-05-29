import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { updateUser } from '../store/authSlice';
import api from '../api/axios';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';

export default function Settings() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { success, error: toastError } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name:        user?.name || '',
    title:       user?.title || '',
    bio:         user?.bio || '',
    skills:      Array.isArray(user?.skills) ? user.skills.join(', ') : '',
    hourly_rate: user?.hourly_rate || '',
  });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skillsArr = form.skills.split(',').map((s) => s.trim()).filter(Boolean);
      const r = await api.put('/profile', { ...form, skills: skillsArr, hourly_rate: Number(form.hourly_rate) || 0 });
      dispatch(updateUser(r.data.user));
      success('Profile updated!');
    } catch (err) { toastError(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const f = (field) => ({ value: form[field], onChange: (e) => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account and profile</p>
      </div>

      <Card hover={false}>
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-700/40">
          <Avatar name={user?.name || ''} size="lg" />
          <div>
            <p className="font-semibold text-surface-100">{user?.name}</p>
            <p className="text-sm text-surface-400">{user?.email}</p>
            <span className="badge-gray capitalize mt-1 inline-block">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={save} className="space-y-4">
          <div className="form-group">
            <label className="label-text">Full Name</label>
            <input {...f('name')} className="input-field" />
          </div>
          <div className="form-group">
            <label className="label-text">Professional Title</label>
            <input {...f('title')} placeholder="e.g. Full Stack Developer" className="input-field" />
          </div>
          <div className="form-group">
            <label className="label-text">Bio</label>
            <textarea {...f('bio')} rows={4} className="input-field resize-none" placeholder="Tell clients about your experience…" />
          </div>
          {user?.role === 'freelancer' && (
            <>
              <div className="form-group">
                <label className="label-text">Skills <span className="text-surface-500">(comma separated)</span></label>
                <input {...f('skills')} placeholder="React, Laravel, Node.js" className="input-field" />
              </div>
              <div className="form-group">
                <label className="label-text">Hourly Rate (₹)</label>
                <input {...f('hourly_rate')} type="number" placeholder="1500" className="input-field" />
              </div>
            </>
          )}
          <Button type="submit" loading={saving}>Save Changes</Button>
        </form>
      </Card>
    </div>
  );
}
