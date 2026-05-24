import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Award } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterStudentPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', mobile: '', department: '', degree: '' });
  const [loading, setLoading] = useState(false);
  const { registerStudent } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await registerStudent(form);
      toast.success('Welcome to AlumniConnect!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" style={{ background: 'var(--cream)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)' }}>
              <Award size={22} color="#0f1f3d" />
            </div>
            <span className="font-display font-bold text-xl" style={{ color: 'var(--navy)' }}>AlumniConnect</span>
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>Student Registration</h1>
          <p className="text-slate-500 text-sm mt-2">Connect with alumni mentors and explore opportunities</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Full Name *</label>
              <input type="text" className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Email *</label>
              <input type="email" className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Password *</label>
              <input type="password" className="input-field" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Department</label>
                <input type="text" className="input-field" placeholder="e.g. CSE" value={form.department} onChange={e => setForm({...form, department: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Degree</label>
                <input type="text" className="input-field" placeholder="e.g. B.Tech" value={form.degree} onChange={e => setForm({...form, degree: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Mobile</label>
              <input type="tel" className="input-field" value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} />
            </div>
            <button type="submit" className="btn-primary w-full py-3 mt-2" disabled={loading}>
              {loading ? 'Registering...' : 'Create Student Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          Already have an account? <Link to="/login" className="font-medium" style={{ color: 'var(--gold)' }}>Sign In</Link>
          {' · '}
          <Link to="/register" className="font-medium" style={{ color: 'var(--navy)' }}>Alumni? Register here</Link>
        </p>
      </div>
    </div>
  );
}
