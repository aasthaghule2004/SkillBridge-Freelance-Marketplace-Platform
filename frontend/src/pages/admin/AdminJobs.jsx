import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import api from '../../api/axios';
import Badge from '../../components/ui/Badge';
import { PageSpinner } from '../../components/ui/Spinner';
import Card from '../../components/ui/Card';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function AdminJobs() {
  const { user } = useAuth();
  const [jobs, setJobs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get(`/dashboard?user_id=${user.id}`).then((r) => setJobs(r.data.jobs || [])).finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter((j) => `${j.title} ${j.client_name} ${j.status}`.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <PageSpinner />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">Job Moderation</h1>
        <p className="page-subtitle">{jobs.length} total jobs</p>
      </div>
      <div className="form-group max-w-sm">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs…" className="input-field" />
      </div>
      <Card hover={false}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-700/40">
                <th className="table-header text-left py-3 px-4">Job</th>
                <th className="table-header text-left py-3 px-4">Client</th>
                <th className="table-header text-left py-3 px-4">Budget</th>
                <th className="table-header text-left py-3 px-4">Status</th>
                <th className="table-header text-left py-3 px-4">Proposals</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((j) => (
                <tr key={j.id} className="border-b border-surface-700/20 hover:bg-surface-700/20 transition-colors">
                  <td className="table-cell font-medium max-w-xs truncate">{j.title}</td>
                  <td className="table-cell text-surface-400">{j.client_name}</td>
                  <td className="table-cell text-brand-400 font-semibold">{money(j.budget)}</td>
                  <td className="table-cell"><Badge status={j.status} /></td>
                  <td className="table-cell text-surface-400">{j.proposal_count || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
