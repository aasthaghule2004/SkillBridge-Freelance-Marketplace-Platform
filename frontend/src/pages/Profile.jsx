import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Clock, Star } from 'lucide-react';
import api from '../api/axios';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import Card from '../components/ui/Card';
import { PageSpinner } from '../components/ui/Spinner';

function money(v) { return `₹${Number(v || 0).toLocaleString('en-IN')}`; }

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/users/${id}`).then((r) => setProfile(r.data.user || r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageSpinner />;
  if (!profile) return <div className="text-center py-20 text-surface-400">User not found</div>;

  const skills = Array.isArray(profile.skills) ? profile.skills : (typeof profile.skills === 'string' ? JSON.parse(profile.skills || '[]') : []);
  const portfolio = Array.isArray(profile.portfolio) ? profile.portfolio : (typeof profile.portfolio === 'string' ? JSON.parse(profile.portfolio || '[]') : []);

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header card */}
      <Card hover={false}>
        <div className="flex items-start gap-5">
          <Avatar name={profile.name} size="xl" />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-surface-50">{profile.name}</h1>
            <p className="text-brand-400 font-medium mt-0.5">{profile.title}</p>
            <div className="flex items-center gap-4 mt-3">
              <StarRating rating={profile.rating || 5} />
              {profile.hourly_rate > 0 && (
                <span className="text-sm font-semibold text-surface-200">{money(profile.hourly_rate)}/hr</span>
              )}
              <span className="badge-gray capitalize">{profile.role}</span>
            </div>
          </div>
        </div>
        {profile.bio && <p className="text-surface-300 mt-5 leading-relaxed">{profile.bio}</p>}
      </Card>

      {/* Skills */}
      {skills.length > 0 && (
        <Card hover={false}>
          <h2 className="section-title">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => <span key={s} className="skill-chip">{s}</span>)}
          </div>
        </Card>
      )}

      {/* Portfolio */}
      {portfolio.length > 0 && (
        <Card hover={false}>
          <h2 className="section-title">Portfolio</h2>
          <div className="space-y-2">
            {portfolio.map((link) => (
              <a key={link} href={link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm hover:underline">
                🔗 {link}
              </a>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
