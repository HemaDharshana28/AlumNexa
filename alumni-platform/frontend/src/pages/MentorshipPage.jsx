import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Send, CheckCircle, XCircle, Clock, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

const statusColors = {
  pending: { bg: 'rgba(251,191,36,0.1)', text: '#d97706' },
  accepted: { bg: 'rgba(34,197,94,0.1)', text: '#16a34a' },
  rejected: { bg: 'rgba(239,68,68,0.1)', text: '#dc2626' },
  completed: { bg: 'rgba(99,102,241,0.1)', text: '#4338ca' },
  cancelled: { bg: 'rgba(148,163,184,0.1)', text: '#64748b' },
};

function RequestCard({ request, type, onRespond }) {
  const other = type === 'sent' ? request.mentor : request.mentee;
  const sc = statusColors[request.status] || statusColors.pending;

  return (
    <div className="card p-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0"
          style={{ background: 'var(--navy)', color: 'var(--gold)' }}>
          {other?.name?.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium text-sm" style={{ color: 'var(--navy)' }}>{other?.name}</p>
              <p className="text-xs text-slate-400">{other?.currentRole || other?.department}</p>
            </div>
            <span className="badge text-xs capitalize flex-shrink-0" style={{ background: sc.bg, color: sc.text }}>
              {request.status}
            </span>
          </div>
          {request.domain && <p className="text-xs text-slate-500 mt-2">Domain: <span className="font-medium">{request.domain}</span></p>}
          {request.message && <p className="text-xs text-slate-500 mt-1 italic">"{request.message}"</p>}
        </div>
      </div>

      {type === 'received' && request.status === 'pending' && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
          <button onClick={() => onRespond(request._id, 'accepted')} className="btn-primary flex-1 text-xs py-2 flex items-center justify-center gap-1">
            <CheckCircle size={13} /> Accept
          </button>
          <button onClick={() => onRespond(request._id, 'rejected')} className="btn-outline flex-1 text-xs py-2 flex items-center justify-center gap-1 text-red-500 border-red-300">
            <XCircle size={13} /> Decline
          </button>
        </div>
      )}
    </div>
  );
}

function SendRequestModal({ mentorId, onClose, onSent }) {
  const [form, setForm] = useState({ message: '', goals: '', domain: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/mentorship', { mentorId, ...form });
      toast.success('Mentorship request sent!');
      onSent();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <h2 className="font-display text-xl font-bold mb-6" style={{ color: 'var(--navy)' }}>Request Mentorship</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Domain / Area</label>
            <input className="input-field" placeholder="e.g. Software Engineering, Data Science" value={form.domain} onChange={e => setForm({...form, domain: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Message</label>
            <textarea className="input-field" rows={3} placeholder="Introduce yourself..." value={form.message} onChange={e => setForm({...form, message: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Your Goals</label>
            <textarea className="input-field" rows={2} placeholder="What do you hope to learn or achieve?" value={form.goals} onChange={e => setForm({...form, goals: e.target.value})} />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={loading}>
              <Send size={14} /> {loading ? 'Sending...' : 'Send Request'}
            </button>
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MentorshipPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('sent');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(!!searchParams.get('mentor'));
  const mentorId = searchParams.get('mentor');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const url = user?.role === 'admin' ? '/mentorship/admin/all' : `/mentorship?type=${tab}`;
      const { data } = await api.get(url);
      setRequests(data.requests || data.mentorships || []);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, [tab]);

  const handleRespond = async (id, status) => {
    try {
      await api.put(`/mentorship/${id}/respond`, { status });
      toast.success(`Request ${status}`);
      fetchRequests();
    } catch { toast.error('Action failed'); }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>Mentorship</h1>
          <p className="text-slate-500 text-sm mt-1">
            {user?.role === 'alumni' ? 'Manage mentorship requests from students' : 'Connect with experienced alumni mentors'}
          </p>
        </div>
        {(user?.role === 'student' || user?.role === 'alumni') && !mentorId && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Send size={15} /> Send Request
          </button>
        )}
      </div>

      {user?.role !== 'admin' && (
        <div className="flex gap-2 mb-6">
          {(user?.role === 'alumni' ? ['received', 'sent'] : ['sent', 'received']).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
              style={tab === t ? { background: 'var(--navy)' } : {}}>
              {t === 'sent' ? 'Sent Requests' : 'Received Requests'}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" /></div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p>No mentorship requests yet</p>
          {user?.role !== 'alumni' && <p className="text-sm mt-1">Browse the alumni directory to find a mentor</p>}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requests.map(r => (
            <RequestCard key={r._id} request={r} type={user?.role === 'admin' ? 'sent' : tab} onRespond={handleRespond} />
          ))}
        </div>
      )}

      {showModal && (
        <SendRequestModal
          mentorId={mentorId || ''}
          onClose={() => setShowModal(false)}
          onSent={fetchRequests}
        />
      )}
    </Layout>
  );
}
