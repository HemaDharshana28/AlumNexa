import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Users, Calendar, BookOpen, Megaphone, TrendingUp, Award, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-6 flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color + '15' }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold" style={{ color: 'var(--navy)' }}>{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.role === 'admin') {
          const { data } = await api.get('/users/stats');
          setStats(data.stats);
        }
        const [annRes, evRes] = await Promise.all([
          api.get('/announcements?limit=3'),
          api.get('/events?upcoming=true&limit=3'),
        ]);
        setAnnouncements(annRes.data.announcements || []);
        setEvents(evRes.data.events || []);
      } catch {}
    };
    fetchData();
  }, [user]);

  return (
    <Layout>
      {/* Welcome header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>
          Welcome back, <span style={{ color: 'var(--gold)' }}>{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-slate-500 mt-1 text-sm capitalize">
          {user?.role} · {user?.department || 'Alumni Connect Platform'}
        </p>
      </div>

      {/* Admin stats */}
      {user?.role === 'admin' && stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Users} label="Total Alumni" value={stats.totalAlumni} color="#c9a84c" />
          <StatCard icon={Award} label="Students" value={stats.totalStudents} color="#3b82f6" />
          <StatCard icon={TrendingUp} label="Total Members" value={stats.total} color="#10b981" />
          <StatCard icon={Users} label="Admins" value={stats.totalAdmins} color="#8b5cf6" />
        </div>
      )}

      {/* Quick actions */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {user?.role !== 'admin' && (
          <Link to="/alumni-directory" className="card p-5 hover:shadow-md cursor-pointer block">
            <Users size={24} style={{ color: 'var(--gold)' }} className="mb-3" />
            <h3 className="font-semibold" style={{ color: 'var(--navy)' }}>Alumni Directory</h3>
            <p className="text-sm text-slate-500 mt-1">Find and connect with alumni</p>
          </Link>
        )}
        <Link to="/events" className="card p-5 hover:shadow-md cursor-pointer block">
          <Calendar size={24} style={{ color: 'var(--gold)' }} className="mb-3" />
          <h3 className="font-semibold" style={{ color: 'var(--navy)' }}>Events</h3>
          <p className="text-sm text-slate-500 mt-1">Upcoming events & reunions</p>
        </Link>
        <Link to="/mentorship" className="card p-5 hover:shadow-md cursor-pointer block">
          <BookOpen size={24} style={{ color: 'var(--gold)' }} className="mb-3" />
          <h3 className="font-semibold" style={{ color: 'var(--navy)' }}>Mentorship</h3>
          <p className="text-sm text-slate-500 mt-1">{user?.role === 'alumni' ? 'Manage mentee requests' : 'Request a mentor'}</p>
        </Link>
        {user?.role === 'admin' && (
          <Link to="/registrations" className="card p-5 hover:shadow-md cursor-pointer block">
            <Award size={24} style={{ color: 'var(--gold)' }} className="mb-3" />
            <h3 className="font-semibold" style={{ color: 'var(--navy)' }}>Reg Numbers</h3>
            <p className="text-sm text-slate-500 mt-1">Manage registration numbers</p>
          </Link>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Announcements */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2" style={{ color: 'var(--navy)' }}>
              <Bell size={17} style={{ color: 'var(--gold)' }} /> Latest Announcements
            </h2>
            <Link to="/announcements" className="text-xs" style={{ color: 'var(--gold)' }}>View all →</Link>
          </div>
          {announcements.length === 0 ? (
            <p className="text-slate-400 text-sm">No announcements yet</p>
          ) : (
            <div className="space-y-3">
              {announcements.map(a => (
                <div key={a._id} className="pb-3 border-b border-slate-100 last:border-0">
                  <p className="text-sm font-medium" style={{ color: 'var(--navy)' }}>{a.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming events */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2" style={{ color: 'var(--navy)' }}>
              <Calendar size={17} style={{ color: 'var(--gold)' }} /> Upcoming Events
            </h2>
            <Link to="/events" className="text-xs" style={{ color: 'var(--gold)' }}>View all →</Link>
          </div>
          {events.length === 0 ? (
            <p className="text-slate-400 text-sm">No upcoming events</p>
          ) : (
            <div className="space-y-3">
              {events.map(ev => (
                <div key={ev._id} className="pb-3 border-b border-slate-100 last:border-0 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg flex flex-col items-center justify-center flex-shrink-0 text-white text-xs font-bold" style={{ background: 'var(--navy)' }}>
                    <span>{new Date(ev.date).getDate()}</span>
                    <span className="text-xs opacity-70">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--navy)' }}>{ev.title}</p>
                    <p className="text-xs text-slate-400">{ev.location || 'Virtual'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
