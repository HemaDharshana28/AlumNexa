import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Briefcase, GraduationCap, Link2, Phone, Send, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AlumniProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/users/${id}`)
      .then(({ data }) => setProfile(data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Layout><div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" /></div></Layout>;
  if (!profile) return <Layout><p className="text-slate-400">Profile not found.</p></Layout>;

  return (
    <Layout>
      <Link to="/alumni-directory" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 transition-colors">
        <ArrowLeft size={15} /> Back to Directory
      </Link>

      <div className="max-w-2xl">
        {/* Header card */}
        <div className="card p-8 mb-5">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,var(--navy),var(--navy-light))', color: 'var(--gold)' }}>
              {profile.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy)' }}>{profile.name}</h1>
              {(profile.currentRole || profile.currentCompany) && (
                <p className="text-slate-600 flex items-center gap-1.5 mt-1">
                  <Briefcase size={14} />
                  {[profile.currentRole, profile.currentCompany].filter(Boolean).join(' @ ')}
                </p>
              )}
              {profile.location && (
                <p className="text-slate-400 flex items-center gap-1.5 mt-1 text-sm">
                  <MapPin size={13} /> {profile.location}
                </p>
              )}
              <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-500">
                {profile.department && (
                  <span className="flex items-center gap-1">
                    <GraduationCap size={12} /> {profile.degree} · {profile.department}
                  </span>
                )}
                {profile.graduationYear && <span>Class of {profile.graduationYear}</span>}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          {user?.id !== id && (
            <div className="flex gap-3 mt-6 pt-6 border-t border-slate-100">
              {profile.role === 'alumni' && (
                <Link to={`/mentorship?mentor=${profile._id}`} className="btn-primary flex items-center gap-2 text-sm">
                  <Send size={14} /> Request Mentorship
                </Link>
              )}
              {profile.linkedIn && (
                <a href={profile.linkedIn} target="_blank" rel="noopener noreferrer" className="btn-outline flex items-center gap-2 text-sm">
                  <Link2 size={14} /> LinkedIn
                </a>
              )}
            </div>
          )}
        </div>

        {/* Bio */}
        {profile.bio && (
          <div className="card p-6 mb-5">
            <h2 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>About</h2>
            <p className="text-slate-600 text-sm leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {/* Skills */}
        {profile.skills?.length > 0 && (
          <div className="card p-6 mb-5">
            <h2 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Skills & Expertise</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map(s => (
                <span key={s} className="badge" style={{ background: 'rgba(201,168,76,0.1)', color: 'var(--gold)' }}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Contact (only show mobile if exists and user is logged in) */}
        {profile.mobile && (
          <div className="card p-6">
            <h2 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Contact</h2>
            <p className="text-sm text-slate-600 flex items-center gap-2">
              <Phone size={14} /> {profile.mobile}
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
