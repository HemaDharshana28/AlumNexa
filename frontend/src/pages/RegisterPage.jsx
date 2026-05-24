import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Award, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [regVerified, setRegVerified] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', registrationNumber: '', mobile: '' });
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const verifyRegNumber = async () => {
    if (!form.registrationNumber.trim()) return;
    setVerifying(true);
    try {
      const { data } = await api.post('/registration/verify', { registrationNumber: form.registrationNumber });
      setRegVerified(data.details);
      toast.success('Registration number verified!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid registration number');
      setRegVerified(null);
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, registrationNumber: form.registrationNumber, mobile: form.mobile });
      toast.success('Registration successful! Welcome!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" style={{ background: 'var(--cream)' }}>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)' }}>
              <Award size={22} color="#0f1f3d" />
            </div>
            <span className="font-display font-bold text-xl" style={{ color: 'var(--navy)' }}>AlumniConnect</span>
          </div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>Alumni Registration</h1>
          <p className="text-slate-500 text-sm mt-2">Verify your registration number to get started</p>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'text-navy' : 'bg-slate-200 text-slate-400'}`}
                style={step >= s ? { background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', color: '#0f1f3d' } : {}}>
                {s}
              </div>
              <span className="text-sm font-medium text-slate-500">{s === 1 ? 'Verify ID' : 'Create Account'}</span>
              {s < 2 && <div className="w-8 h-px bg-slate-300" />}
            </div>
          ))}
        </div>

        <div className="card p-8">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Registration Number *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. 2019CS001"
                  value={form.registrationNumber}
                  onChange={(e) => setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })}
                />
                <p className="text-xs text-slate-400 mt-1">Enter the registration number assigned to you by the institution</p>
              </div>
              <button onClick={verifyRegNumber} className="btn-primary w-full py-3" disabled={verifying || !form.registrationNumber.trim()}>
                {verifying ? 'Verifying...' : 'Verify Registration Number'}
              </button>
              <p className="text-center text-sm text-slate-500">
                Not an alumni?{' '}
                <Link to="/register-student" className="font-medium" style={{ color: 'var(--gold)' }}>Register as Student</Link>
              </p>
            </div>
          )}

          {step === 2 && regVerified && (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Verified badge */}
              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
                <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-green-700">Registration Verified</p>
                  <p className="text-green-600 text-xs">{regVerified.registrationNumber} · {regVerified.department} · Class of {regVerified.graduationYear}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Full Name *</label>
                  <input type="text" className="input-field" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Email *</label>
                  <input type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Password *</label>
                  <input type="password" className="input-field" placeholder="Min 6 chars" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Confirm Password *</label>
                  <input type="password" className="input-field" placeholder="Repeat password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Mobile Number</label>
                  <input type="tel" className="input-field" placeholder="+91 98765 43210" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Alumni Account'}
              </button>
              <button type="button" className="w-full text-sm text-slate-500 hover:text-slate-700" onClick={() => setStep(1)}>
                ← Back to verification
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-slate-500 mt-4">
          Already have an account? <Link to="/login" className="font-medium" style={{ color: 'var(--gold)' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
