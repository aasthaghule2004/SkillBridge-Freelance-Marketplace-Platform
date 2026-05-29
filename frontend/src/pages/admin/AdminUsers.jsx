import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import api from '../../api/axios';
import Avatar from '../../components/ui/Avatar';
import { PageSpinner } from '../../components/ui/Spinner';
import Card from '../../components/ui/Card';

export default function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get(`/dashboard?user_id=${user.id}`).then((r) => setUsers(r.data.users || [])).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <PageSpinner />;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <p className="page-subtitle">{users.length} total users</p>
      </div>
      <div className="form-group max-w-sm">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…" className="input-field" />
      </div>
      <Card hover={false}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-700/40">
                <th className="table-header text-left py-3 px-4">User</th>
                <th className="table-header text-left py-3 px-4">Email</th>
                <th className="table-header text-left py-3 px-4">Role</th>
                <th className="table-header text-left py-3 px-4">Rating</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-surface-700/20 hover:bg-surface-700/20 transition-colors">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <Avatar name={u.name} size="sm" />
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="table-cell text-surface-400">{u.email}</td>
                  <td className="table-cell">
                    <span className={`text-xs px-2.5 py-1 rounded-full capitalize font-medium ${u.role === 'admin' ? 'bg-red-500/15 text-red-400' : u.role === 'client' ? 'bg-brand-500/15 text-brand-400' : 'bg-blue-500/15 text-blue-400'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="table-cell text-amber-400">★ {u.rating || 5}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
