import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { Search, UserCheck, UserX, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 50, ...(search && { search }), ...(roleFilter && { role: roleFilter }) });
      const { data } = await api.get(`/users?${params}`);
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load users'); } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search, roleFilter]);

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.put(`/users/${id}/toggle-status`);
      toast.success(data.message);
      fetchUsers();
    } catch { toast.error('Failed'); }
  };

  const roleColors = { admin: '#8b5cf6', alumni: '#c9a84c', student: '#3b82f6' };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>User Management</h1>
        <p className="text-slate-500 text-sm mt-1">{total} total users</p>
      </div>

      <div className="card p-5 mb-6 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-auto" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="alumni">Alumni</option>
          <option value="student">Student</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100" style={{ background: 'rgba(15,31,61,0.02)' }}>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Name</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Email</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Role</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Department</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Status</th>
                <th className="text-left px-5 py-4 font-semibold text-slate-600">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: (roleColors[u.role] || '#ccc') + '20', color: roleColors[u.role] || '#666' }}>
                        {u.name.charAt(0)}
                      </div>
                      <span className="font-medium" style={{ color: 'var(--navy)' }}>{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className="badge capitalize" style={{ background: (roleColors[u.role] || '#ccc') + '15', color: roleColors[u.role] || '#666' }}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{u.department || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${u.isActive ? '' : 'opacity-60'}`}
                      style={u.isActive ? { background: 'rgba(34,197,94,0.1)', color: '#16a34a' } : { background: 'rgba(239,68,68,0.1)', color: '#dc2626' }}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {u.role !== 'admin' && (
                      <button onClick={() => toggleStatus(u._id)} className="text-xs flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors">
                        {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12 text-slate-400">No users found</div>
          )}
        </div>
      )}
    </Layout>
  );
}
