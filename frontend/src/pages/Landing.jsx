import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Star, Shield, Zap, Globe, Code2,
  Palette, Brain, Video, PenLine, TrendingUp, CheckCircle2,
} from 'lucide-react';

const categories = [
  { icon: Code2,       label: 'Development',    count: '4.2k jobs' },
  { icon: Palette,     label: 'Design',         count: '2.1k jobs' },
  { icon: Brain,       label: 'AI & ML',        count: '1.8k jobs' },
  { icon: Video,       label: 'Video Editing',  count: '980 jobs' },
  { icon: PenLine,     label: 'Writing',        count: '1.4k jobs' },
  { icon: TrendingUp,  label: 'Marketing',      count: '1.1k jobs' },
];

const freelancers = [
  { name: 'Aarav Sharma',    title: 'Full Stack Developer',   rate: '₹1,800/hr', rating: 4.9, jobs: 42  },
  { name: 'Nisha Patel',     title: 'UI/UX Designer',         rate: '₹1,500/hr', rating: 4.8, jobs: 38  },
  { name: 'Rohan Mehta',     title: 'AI Engineer',            rate: '₹2,200/hr', rating: 5.0, jobs: 27  },
  { name: 'Priya Kapoor',    title: 'Content Strategist',     rate: '₹900/hr',   rating: 4.7, jobs: 65  },
];

const stats = [
  { value: '12k+',   label: 'Verified Freelancers' },
  { value: '4.9/5',  label: 'Avg Project Rating' },
  { value: '₹2.4Cr', label: 'Protected in Escrow' },
  { value: '98%',    label: 'Client Satisfaction' },
];

const how = [
  { step: '01', title: 'Post Your Job',        desc: 'Describe your project, set a budget, and required skills.' },
  { step: '02', title: 'Receive Proposals',    desc: 'Review bids from top-rated freelancers within hours.' },
  { step: '03', title: 'Hire & Fund Escrow',   desc: 'Select the best fit. Funds are safely held until work is done.' },
  { step: '04', title: 'Release Payment',      desc: 'Approve the work and payment is instantly released.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-900 text-surface-100 overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 glass border-b border-surface-700/40 flex items-center px-6">
        <div className="flex items-center gap-2.5 mr-auto">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow">
            <span className="text-white font-black text-sm">SB</span>
          </div>
          <span className="font-bold text-surface-50 text-lg">SkillBridge</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-surface-400">
          <a href="#categories" className="hover:text-surface-100 transition-colors">Browse</a>
          <a href="#how"        className="hover:text-surface-100 transition-colors">How it works</a>
          <a href="#freelancers" className="hover:text-surface-100 transition-colors">Talent</a>
        </div>
        <div className="flex items-center gap-3 ml-6">
          <Link to="/login"    className="btn-ghost text-sm">Login</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center bg-dots pt-16">
        {/* Glow blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-sm font-medium mb-6">
              <Zap size={14} /> The #1 Freelance Marketplace in India
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-surface-50 leading-tight mb-6">
              Hire Top Talent,<br />
              <span className="text-gradient">Get Work Done.</span>
            </h1>
            <p className="text-lg md:text-xl text-surface-400 max-w-2xl mx-auto mb-10">
              Post jobs, compare proposals, create escrow-backed contracts, chat in real time, and release payments — all from one powerful platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-base px-8 py-3.5">
                Start Hiring <ArrowRight size={18} />
              </Link>
              <Link to="/register?role=freelancer" className="btn-secondary text-base px-8 py-3.5">
                Offer Your Skills
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          >
            {stats.map(({ value, label }) => (
              <div key={label} className="glass-card p-5 text-center">
                <div className="text-3xl font-black text-gradient mb-1">{value}</div>
                <div className="text-sm text-surface-400">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-surface-50 mb-3">Browse by Category</h2>
            <p className="text-surface-400">Find the perfect freelancer for every skill area</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {categories.map(({ icon: Icon, label, count }) => (
              <motion.div
                key={label}
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass-card p-6 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-500/15 flex items-center justify-center mb-4 group-hover:bg-brand-500/25 transition-colors">
                  <Icon size={24} className="text-brand-400" />
                </div>
                <h3 className="font-semibold text-surface-100 mb-1">{label}</h3>
                <p className="text-sm text-surface-400">{count}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 px-6 bg-surface-950/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-surface-50 mb-3">How It Works</h2>
            <p className="text-surface-400">From posting to payment in 4 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {how.map(({ step, title, desc }, i) => (
              <motion.div
                key={step}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="w-14 h-14 rounded-2xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-2xl font-black text-brand-400 mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-surface-100 mb-2">{title}</h3>
                <p className="text-sm text-surface-400">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Freelancers */}
      <section id="freelancers" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-surface-50 mb-3">Top Talent</h2>
            <p className="text-surface-400">Work with verified, top-rated professionals</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {freelancers.map(({ name, title, rate, rating, jobs }) => (
              <motion.div key={name} whileHover={{ y: -6 }} className="glass-card p-5 text-center">
                <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center text-xl font-bold text-white mx-auto mb-4 ring-4 ring-brand-500/20">
                  {name.split(' ').map((p) => p[0]).join('')}
                </div>
                <h3 className="font-semibold text-surface-100 mb-0.5">{name}</h3>
                <p className="text-xs text-surface-400 mb-3">{title}</p>
                <div className="flex items-center justify-center gap-1 mb-2">
                  <Star size={13} className="text-amber-400 fill-amber-400" />
                  <span className="text-sm font-medium text-surface-200">{rating}</span>
                  <span className="text-xs text-surface-500">({jobs} jobs)</span>
                </div>
                <span className="text-sm font-semibold text-brand-400">{rate}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="py-20 px-6 bg-surface-950/50">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Shield,       title: 'Escrow Protection',    desc: 'Funds held securely until work is approved.' },
              { icon: CheckCircle2, title: 'Verified Talent',      desc: 'Every freelancer is verified and reviewed.' },
              { icon: Globe,        title: '24/7 Support',         desc: 'Help available around the clock.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card p-6 flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center flex-shrink-0">
                  <Icon size={20} className="text-brand-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-surface-100 mb-1">{title}</h3>
                  <p className="text-sm text-surface-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold text-surface-50 mb-4">Ready to Get Started?</h2>
          <p className="text-surface-400 mb-8">Join thousands of clients and freelancers already on SkillBridge</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5">Create Free Account <ArrowRight size={18} /></Link>
            <Link to="/login"    className="btn-secondary text-base px-8 py-3.5">Login</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-700/40 py-10 px-6 text-center text-sm text-surface-500">
        © 2025 SkillBridge — The freelance marketplace built with React & Laravel
      </footer>
    </div>
  );
}
