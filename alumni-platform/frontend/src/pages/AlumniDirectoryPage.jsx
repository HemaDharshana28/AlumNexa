import { useState, useEffect, useCallback } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { Search, MapPin, Briefcase, GraduationCap, Link2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

function AlumniCard({ alumni }) {
  return (
    <div className="card p-5 hover:shadow-lg transition-shadow">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,var(--navy),var(--navy-light))', color: 'var(--gold)' }}>
          {alumni.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold truncate" style={{ color: 'var(--navy)' }}>{alumni.name}</h3>
          {alumni.currentRole && (
            <p className="text-sm text-slate-600 flex items-center gap-1 mt-0.5">
              <Briefcase size={12} /> {alumni.currentRole}{alumni.currentCompany ? ` @ ${alumni.currentCompany}` : ''}
            </p>
          )}
          {alumni.location && (
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin size={11} /> {alumni.location}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
            {alumni.department && <span className="flex items-center gap-1"><GraduationCap size={11} /> {alumni.department}</span>}
            {alumni.graduationYear && <span>Class of {alumni.graduationYear}</span>}
          </div>
          {alumni.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {alumni.skills.slice(0, 3).map(s => (
                <span key={s} className="badge" style={{ background: 'rgba(201,168,76,0.1)', color: 'var(--gold)' }}>{s}</span>
              ))}
              {alumni.skills.length > 3 && <span className="text-xs text-slate-400">+{alumni.skills.length - 3}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
        <Link to={`/profile/${alumni._id}`} className="btn-outline text-xs py-1.5 px-3 flex-1 text-center">View Profile</Link>
        <Link to={`/mentorship?mentor=${alumni._id}`} className="btn-primary text-xs py-1.5 px-3 flex-1 text-center">Request Mentorship</Link>
      </div>
    </div>
  );
}

export default function AlumniDirectoryPage() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', graduationYear: '' });
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchAlumni = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, ...(search && { search }), ...filters });
      const { data } = await api.get(`/users/alumni?${params}`);
      setAlumni(data.alumni);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load alumni');
    } finally {
      setLoading(false);
    }
  }, [page, search, filters]);

  useEffect(() => { fetchAlumni(); }, [fetchAlumni]);

  const departments = ['CSE', 'ECE', 'ME', 'CE', 'IT', 'MBA', 'Law'];

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>Alumni Directory</h1>
        <p className="text-slate-500 text-sm mt-1">{total} alumni found</p>
      </div>

      {/* Search & Filters */}
      <div className="card p-5 mb-6 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-field pl-9"
            placeholder="Search by name, company, role..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="input-field w-auto min-w-40" value={filters.department} onChange={e => { setFilters({...filters, department: e.target.value}); setPage(1); }}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <input
          type="number"
          className="input-field w-36"
          placeholder="Graduation Year"
          value={filters.graduationYear}
          onChange={e => { setFilters({...filters, graduationYear: e.target.value}); setPage(1); }}
        />
        <button onClick={() => { setSearch(''); setFilters({ department: '', graduationYear: '' }); setPage(1); }} className="btn-outline text-sm px-4">Clear</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" />
        </div>
      ) : alumni.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <GraduationCap size={40} className="mx-auto mb-3 opacity-30" />
          <p>No alumni found matching your criteria</p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {alumni.map(a => <AlumniCard key={a._id} alumni={a} />)}
          </div>

          {/* Pagination */}
          <div className="flex justify-center gap-2 mt-8">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} className="btn-outline text-sm px-4 disabled:opacity-40">← Prev</button>
            <span className="flex items-center text-sm text-slate-500 px-4">Page {page}</span>
            <button onClick={() => setPage(p => p+1)} disabled={alumni.length < 12} className="btn-outline text-sm px-4 disabled:opacity-40">Next →</button>
          </div>
        </>
      )}
    </Layout>
  );
}
