import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search as SearchIcon, Briefcase, User } from 'lucide-react';
import api from '../api/axios';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [q, setQ]           = useState(params.get('q') || '');
  const [tab, setTab]       = useState('jobs');
  const [results, setResults] = useState({ jobs: [], freelancers: [] });
  const [loading, setLoading] = useState(false);

  const search = async (query = q) => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const r = await api.get('/search', { params: { q: query } });
      setResults(r.data);
    } catch {
      // fallback
    } finally { setLoading(false); }
  };

  useEffect(() => { const q2 = params.get('q'); if (q2) { setQ(q2); search(q2); } }, []);

  const onSubmit = (e) => { e.preventDefault(); setParams({ q }); search(); };

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Search</h1>
      </div>

      <form onSubmit={onSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs, freelancers, skills…" className="input-field pl-9" />
        </div>
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {/* Tabs */}
      <div className="flex gap-2">
        {[{ id: 'jobs', icon: Briefcase, label: `Jobs (${results.jobs.length})` }, { id: 'freelancers', icon: User, label: `Freelancers (${results.freelancers.length})` }].map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === id ? 'bg-brand-500 text-white' : 'bg-surface-700 text-surface-400 hover:bg-surface-600'}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {loading && <PageSpinner />}

      {!loading && tab === 'jobs' && (
        <div className="space-y-4">
          {results.jobs.length === 0 && q && <p className="text-surface-500 text-center py-8">No jobs found for "{q}"</p>}
          {results.jobs.map((j) => (
            <Card key={j.id}>
              <div className="flex justify-between items-start">
                <div>
                  <Badge status={j.status} className="mb-2" />
                  <Link to={`/jobs/${j.id}`} className="block font-semibold text-surface-100 hover:text-brand-400 transition-colors mb-1">{j.title}</Link>
                  <p className="text-sm text-surface-400 line-clamp-2">{j.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">{(j.skills || []).map((s) => <span key={s} className="skill-chip">{s}</span>)}</div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="font-bold text-brand-400">{money(j.budget)}</p>
                  <p className="text-xs text-surface-400 mt-1">{j.timeline}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!loading && tab === 'freelancers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.freelancers.length === 0 && q && <p className="text-surface-500 col-span-2 text-center py-8">No freelancers found for "{q}"</p>}
          {results.freelancers.map((f) => (
            <Card key={f.id}>
              <div className="flex items-start gap-3">
                <Avatar name={f.name} size="md" />
                <div className="flex-1">
                  <Link to={`/profile/${f.id}`} className="font-semibold text-surface-100 hover:text-brand-400 transition-colors">{f.name}</Link>
                  <p className="text-xs text-brand-400">{f.title}</p>
                  <StarRating rating={f.rating} size={13} className="mt-1" />
                  {f.hourly_rate > 0 && <p className="text-sm font-semibold text-surface-200 mt-1">{money(f.hourly_rate)}/hr</p>}
                  <div className="flex flex-wrap gap-1 mt-2">{(f.skills || []).slice(0, 4).map((s) => <span key={s} className="skill-chip">{s}</span>)}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
