import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Megaphone, Pin, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const catColors = {
  news: { bg: 'rgba(59,130,246,0.1)', text: '#2563eb' },
  achievement: { bg: 'rgba(201,168,76,0.12)', text: '#c9a84c' },
  opportunity: { bg: 'rgba(34,197,94,0.1)', text: '#16a34a' },
  general: { bg: 'rgba(148,163,184,0.1)', text: '#64748b' },
};

function CreateModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', content: '', category: 'general', targetAudience: 'all', isPinned: false });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/announcements', form);
      toast.success('Announcement published!');
      onCreated();
      onClose();
    } catch { toast.error('Failed'); } finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-8">
        <h2 className="font-display text-xl font-bold mb-6" style={{ color: 'var(--navy)' }}>New Announcement</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Title *</label>
            <input className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Content *</label>
            <textarea className="input-field" rows={4} value={form.content} onChange={e => setForm({...form, content: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Category</label>
              <select className="input-field" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {['news', 'achievement', 'opportunity', 'general'].map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Audience</label>
              <select className="input-field" value={form.targetAudience} onChange={e => setForm({...form, targetAudience: e.target.value})}>
                <option value="all">Everyone</option>
                <option value="alumni">Alumni Only</option>
                <option value="students">Students Only</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="pin" checked={form.isPinned} onChange={e => setForm({...form, isPinned: e.target.checked})} className="w-4 h-4" />
            <label htmlFor="pin" className="text-sm text-slate-600">Pin this announcement</label>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex-1" disabled={loading}>{loading ? 'Publishing...' : 'Publish'}</button>
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/announcements?limit=20');
      setItems(data.announcements || []);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      toast.success('Deleted');
      fetch();
    } catch { toast.error('Failed'); }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>News & Announcements</h1>
          <p className="text-slate-500 text-sm mt-1">Institutional news and updates</p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> New Announcement
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
          <p>No announcements yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(item => {
            const cc = catColors[item.category] || catColors.general;
            return (
              <div key={item._id} className="card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {item.isPinned && <Pin size={14} style={{ color: 'var(--gold)' }} />}
                      <span className="badge capitalize text-xs" style={{ background: cc.bg, color: cc.text }}>{item.category}</span>
                      <span className="text-xs text-slate-400">{item.targetAudience !== 'all' && `• ${item.targetAudience} only`}</span>
                    </div>
                    <h3 className="font-semibold text-lg" style={{ color: 'var(--navy)' }}>{item.title}</h3>
                    <p className="text-slate-600 text-sm mt-2 leading-relaxed">{item.content}</p>
                    <p className="text-xs text-slate-400 mt-3">
                      By {item.author?.name} · {new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  {user?.role === 'admin' && (
                    <button onClick={() => handleDelete(item._id)} className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreated={fetch} />}
    </Layout>
  );
}
