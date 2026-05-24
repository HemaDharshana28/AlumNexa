import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Award, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--cream)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center px-16 py-12" style={{ background: 'var(--navy)' }}>
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)' }}>
            <Award size={22} color="#0f1f3d" />
          </div>
          <span className="font-display text-2xl font-bold text-white">AlumniConnect</span>
        </div>
        <h2 className="font-display text-4xl font-bold text-white mb-4 leading-tight">
          Welcome<br /><span style={{ color: 'var(--gold)' }}>Back.</span>
        </h2>
        <p className="text-slate-400 max-w-sm">
          Sign in to your alumni account and reconnect with your network, events, and mentorship opportunities.
        </p>
        <div className="mt-12 grid grid-cols-2 gap-4">
          {['10K+ Alumni', '500+ Mentors', '200+ Events', 'Verified Members'].map(s => (
            <div key={s} className="text-sm font-medium py-2 px-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)' }}>✓ {s}</div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)' }}>
              <Award size={18} color="#0f1f3d" />
            </div>
            <span className="font-display font-bold" style={{ color: 'var(--navy)' }}>AlumniConnect</span>
          </div>

          <h1 className="font-display text-3xl font-bold mb-1" style={{ color: 'var(--navy)' }}>Sign In</h1>
          <p className="text-slate-500 mb-8 text-sm">Enter your credentials to access your account</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3 text-sm" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium hover:underline" style={{ color: 'var(--gold)' }}>Register as Alumni</Link>
          </p>
          <p className="text-center text-sm text-slate-500 mt-2">
            <Link to="/register-student" className="font-medium hover:underline" style={{ color: 'var(--navy)' }}>Register as Student</Link>
          </p>

          {/* Demo hint */}
          <div className="mt-8 p-4 rounded-lg text-xs" style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)' }}>
            <p className="font-semibold mb-1" style={{ color: 'var(--navy)' }}>Demo Credentials</p>
            <p className="text-slate-500">Admin: admin@alumni.com / Admin@123</p>
            <p className="text-slate-400 mt-1">Seed admin via: POST /api/seed-admin</p>
          </div>
        </div>
      </div>
    </div>
  );
}
