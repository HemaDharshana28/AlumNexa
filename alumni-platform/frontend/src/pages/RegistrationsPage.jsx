import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { Plus, Trash2, Upload, CheckCircle, Clock, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

function AddSingleModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ registrationNumber: '', assignedName: '', department: '', degree: '', graduationYear: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/registration', { ...form, registrationNumber: form.registrationNumber.toUpperCase() });
      toast.success('Registration number added!');
      onAdded();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <h2 className="font-display text-xl font-bold mb-6" style={{ color: 'var(--navy)' }}>Add Registration Number</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Registration Number *</label>
            <input className="input-field uppercase" placeholder="e.g. 2019CS001" value={form.registrationNumber}
              onChange={e => setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Assigned Student Name</label>
            <input className="input-field" placeholder="Student's full name" value={form.assignedName}
              onChange={e => setForm({ ...form, assignedName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Department</label>
              <input className="input-field" placeholder="e.g. CSE" value={form.department}
                onChange={e => setForm({ ...form, department: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Degree</label>
              <input className="input-field" placeholder="e.g. B.Tech" value={form.degree}
                onChange={e => setForm({ ...form, degree: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Graduation Year</label>
            <input type="number" className="input-field" placeholder="e.g. 2024" value={form.graduationYear}
              onChange={e => setForm({ ...form, graduationYear: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Adding...' : 'Add Number'}
            </button>
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BulkAddModal({ onClose, onAdded }) {
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);

  const parseCSV = (text) => {
    const lines = text.trim().split('\n').filter(l => l.trim());
    return lines.map(line => {
      const [registrationNumber, assignedName, department, degree, graduationYear] = line.split(',').map(s => s.trim());
      return { registrationNumber: registrationNumber?.toUpperCase(), assignedName, department, degree, graduationYear: Number(graduationYear) || undefined };
    }).filter(r => r.registrationNumber);
  };

  const handleTextChange = (text) => {
    setCsvText(text);
    setPreview(parseCSV(text).slice(0, 5));
  };

  const handleSubmit = async () => {
    const registrations = parseCSV(csvText);
    if (!registrations.length) { toast.error('No valid entries found'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/registration/bulk', { registrations });
      toast.success(`${data.count} registration numbers added!`);
      onAdded();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-8">
        <h2 className="font-display text-xl font-bold mb-2" style={{ color: 'var(--navy)' }}>Bulk Add Registration Numbers</h2>
        <p className="text-sm text-slate-500 mb-5">
          Paste CSV data: <code className="bg-slate-100 px-1 rounded text-xs">RegNumber, Name, Department, Degree, GradYear</code>
        </p>
        <textarea
          className="input-field font-mono text-xs"
          rows={8}
          placeholder={"2019CS001, John Smith, CSE, B.Tech, 2023\n2019CS002, Jane Doe, ECE, B.Tech, 2023\n2020ME001, Bob Wilson, ME, B.Tech, 2024"}
          value={csvText}
          onChange={e => handleTextChange(e.target.value)}
        />
        {preview.length > 0 && (
          <div className="mt-4 p-3 rounded-lg" style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)' }}>
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--navy)' }}>Preview ({parseCSV(csvText).length} entries):</p>
            {preview.map((r, i) => (
              <p key={i} className="text-xs text-slate-600">{r.registrationNumber} · {r.assignedName || '—'} · {r.department || '—'}</p>
            ))}
            {parseCSV(csvText).length > 5 && <p className="text-xs text-slate-400 mt-1">...and {parseCSV(csvText).length - 5} more</p>}
          </div>
        )}
        <div className="flex gap-3 mt-5">
          <button onClick={handleSubmit} className="btn-primary flex-1" disabled={loading || !csvText.trim()}>
            {loading ? 'Uploading...' : `Upload ${parseCSV(csvText).length || 0} Numbers`}
          </button>
          <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function RegistrationsPage() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ used: 0, unused: 0 });

  const fetchRegs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 100, ...(filter !== 'all' && { isUsed: filter === 'used' }) });
      const { data } = await api.get(`/registration?${params}`);
      setRegs(data.regs || []);
      setTotal(data.total || 0);

      // Get stats
      const [usedRes, unusedRes] = await Promise.all([
        api.get('/registration?isUsed=true&limit=1'),
        api.get('/registration?isUsed=false&limit=1'),
      ]);
      setStats({ used: usedRes.data.total, unused: unusedRes.data.total });
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchRegs(); }, [filter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this registration number?')) return;
    try {
      await api.delete(`/registration/${id}`);
      toast.success('Deleted');
      fetchRegs();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>Registration Numbers</h1>
          <p className="text-slate-500 text-sm mt-1">Pre-load verified alumni registration numbers</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowBulk(true)} className="btn-outline flex items-center gap-2 text-sm">
            <Upload size={15} /> Bulk Upload
          </button>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> Add Single
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Numbers', value: stats.used + stats.unused, color: 'var(--navy)' },
          { label: 'Used', value: stats.used, color: '#16a34a' },
          { label: 'Available', value: stats.unused, color: 'var(--gold)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-5 text-center">
            <p className="text-2xl font-bold" style={{ color }}>{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {['all', 'unused', 'used'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? 'text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
            style={filter === f ? { background: 'var(--navy)' } : {}}>
            {f === 'all' ? 'All' : f === 'used' ? 'Used' : 'Available'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100" style={{ background: 'rgba(15,31,61,0.02)' }}>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Reg Number</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Assigned Name</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Department</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Class</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Status</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Used By</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600"></th>
              </tr>
            </thead>
            <tbody>
              {regs.map(r => (
                <tr key={r._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4">
                    <code className="font-mono text-sm font-bold" style={{ color: 'var(--navy)' }}>{r.registrationNumber}</code>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{r.assignedName || '—'}</td>
                  <td className="px-5 py-4 text-slate-500">{r.department || '—'}</td>
                  <td className="px-5 py-4 text-slate-500">{r.graduationYear || '—'}</td>
                  <td className="px-5 py-4">
                    {r.isUsed ? (
                      <span className="badge flex items-center gap-1 w-fit" style={{ background: 'rgba(34,197,94,0.1)', color: '#16a34a' }}>
                        <CheckCircle size={11} /> Used
                      </span>
                    ) : (
                      <span className="badge flex items-center gap-1 w-fit" style={{ background: 'rgba(201,168,76,0.1)', color: 'var(--gold)' }}>
                        <Clock size={11} /> Available
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs">
                    {r.usedBy ? (
                      <span>{r.usedBy.name}<br /><span className="text-slate-400">{r.usedBy.email}</span></span>
                    ) : '—'}
                  </td>
                  <td className="px-5 py-4">
                    {!r.isUsed && (
                      <button onClick={() => handleDelete(r._id)} className="text-slate-300 hover:text-red-400 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {regs.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <GraduationCap size={36} className="mx-auto mb-3 opacity-30" />
              <p>No registration numbers found</p>
            </div>
          )}
        </div>
      )}

      {showAdd && <AddSingleModal onClose={() => setShowAdd(false)} onAdded={fetchRegs} />}
      {showBulk && <BulkAddModal onClose={() => setShowBulk(false)} onAdded={fetchRegs} />}
    </Layout>
  );
}
