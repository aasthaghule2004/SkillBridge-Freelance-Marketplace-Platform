import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Briefcase, Users, ArrowRight, ArrowLeft } from 'lucide-react';
import { registerUser } from '../store/authSlice';
import { useToast } from '../hooks/useToast';
import Button from '../components/ui/Button';

const step1Schema = z.object({
  name:     z.string().min(2, 'Name must be at least 2 characters'),
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Register() {
  const dispatch = useDispatch();
  const navigate  = useNavigate();
  const { loading } = useSelector((s) => s.auth);
  const { success, error: toastError } = useToast();

  const [step, setStep]       = useState(1);
  const [role, setRole]       = useState('freelancer');
  const [profile, setProfile] = useState({ title: '', bio: '', skills: '', hourly_rate: '' });
  const [baseData, setBaseData] = useState({});

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(step1Schema),
  });

  const onStep1 = (values) => { setBaseData(values); setStep(2); };

  const onStep3 = async () => {
    const skillsArr = profile.skills ? profile.skills.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const payload = {
      ...baseData,
      role,
      title: profile.title || (role === 'client' ? 'Hiring Client' : 'Freelancer'),
      bio:   profile.bio || '',
      skills: skillsArr,
      portfolio: [],
      hourly_rate: Number(profile.hourly_rate) || 0,
    };
    const res = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(res)) {
      success('Account created! Welcome to SkillBridge 🎉');
      navigate('/dashboard');
    } else {
      toastError(res.payload || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 bg-dots flex items-center justify-center px-4 py-10">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-500/8 rounded-full blur-3xl pointer-events-none" />
      <motion.div
        className="w-full max-w-lg relative"
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-glow">
              <span className="text-white font-black">SB</span>
            </div>
            <span className="text-xl font-bold text-surface-50">SkillBridge</span>
          </Link>
        </div>

        <div className="glass-card p-8">
          {/* Progress */}
          <div className="flex items-center gap-3 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${s <= step ? 'bg-brand-500' : 'bg-surface-700'}`} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* Step 1: Credentials */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center">
                    <UserPlus size={20} className="text-brand-400" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-surface-50">Create Account</h1>
                    <p className="text-sm text-surface-400">Step 1 of 3 — Your credentials</p>
                  </div>
                </div>
                <form onSubmit={handleSubmit(onStep1)} className="space-y-4">
                  <div className="form-group">
                    <label className="label-text">Full Name</label>
                    <input {...register('name')} placeholder="Aarav Sharma" className={`input-field ${errors.name ? 'border-red-500' : ''}`} />
                    {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
                  </div>
                  <div className="form-group">
                    <label className="label-text">Email</label>
                    <input {...register('email')} type="email" placeholder="you@example.com" className={`input-field ${errors.email ? 'border-red-500' : ''}`} />
                    {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
                  </div>
                  <div className="form-group">
                    <label className="label-text">Password</label>
                    <input {...register('password')} type="password" placeholder="Min 6 characters" className={`input-field ${errors.password ? 'border-red-500' : ''}`} />
                    {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
                  </div>
                  <Button type="submit" className="w-full justify-center">Continue <ArrowRight size={16} /></Button>
                </form>
              </motion.div>
            )}

            {/* Step 2: Role selection */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-surface-50 mb-2">Choose Your Role</h2>
                <p className="text-sm text-surface-400 mb-6">Step 2 of 3 — How will you use SkillBridge?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {[
                    { value: 'client',     icon: Briefcase, title: 'I am a Client',     desc: 'Post jobs, review proposals, and hire top freelancers.' },
                    { value: 'freelancer', icon: Users,      title: 'I am a Freelancer', desc: 'Browse jobs, send proposals, and get paid securely.' },
                  ].map(({ value, icon: Icon, title, desc }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRole(value)}
                      className={`p-5 rounded-xl border-2 text-left transition-all ${role === value ? 'border-brand-500 bg-brand-500/10' : 'border-surface-700 bg-surface-800/50 hover:border-surface-600'}`}
                    >
                      <Icon size={24} className={role === value ? 'text-brand-400' : 'text-surface-400'} />
                      <p className={`font-semibold mt-3 mb-1 ${role === value ? 'text-surface-50' : 'text-surface-200'}`}>{title}</p>
                      <p className="text-xs text-surface-400">{desc}</p>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setStep(1)} className="flex-1 justify-center"><ArrowLeft size={16} /> Back</Button>
                  <Button onClick={() => setStep(3)} className="flex-1 justify-center">Continue <ArrowRight size={16} /></Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Profile info */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-bold text-surface-50 mb-2">Complete Your Profile</h2>
                <p className="text-sm text-surface-400 mb-6">Step 3 of 3 — Tell us about yourself</p>
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="label-text">Professional Title</label>
                    <input value={profile.title} onChange={(e) => setProfile((p) => ({ ...p, title: e.target.value }))} placeholder={role === 'client' ? 'Startup Founder' : 'Full Stack Developer'} className="input-field" />
                  </div>
                  <div className="form-group">
                    <label className="label-text">Bio</label>
                    <textarea value={profile.bio} onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))} rows={3} placeholder="Tell clients about your experience…" className="input-field resize-none" />
                  </div>
                  {role === 'freelancer' && (
                    <>
                      <div className="form-group">
                        <label className="label-text">Skills <span className="text-surface-500">(comma separated)</span></label>
                        <input value={profile.skills} onChange={(e) => setProfile((p) => ({ ...p, skills: e.target.value }))} placeholder="React, Laravel, UI/UX" className="input-field" />
                      </div>
                      <div className="form-group">
                        <label className="label-text">Hourly Rate (₹)</label>
                        <input type="number" value={profile.hourly_rate} onChange={(e) => setProfile((p) => ({ ...p, hourly_rate: e.target.value }))} placeholder="1500" className="input-field" />
                      </div>
                    </>
                  )}
                </div>
                <div className="flex gap-3 mt-6">
                  <Button variant="secondary" onClick={() => setStep(2)} className="flex-1 justify-center"><ArrowLeft size={16} /> Back</Button>
                  <Button loading={loading} onClick={onStep3} className="flex-1 justify-center">Create Account 🎉</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center text-sm text-surface-400 mt-6">
            Already have an account? <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
