import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Edit3, Save, X, Phone, Link2, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        mobile: user.mobile || '',
        currentCompany: user.currentCompany || '',
        currentRole: user.currentRole || '',
        location: user.location || '',
        linkedIn: user.linkedIn || '',
        department: user.department || '',
        degree: user.degree || '',
        graduationYear: user.graduationYear || '',
        skills: user.skills || [],
      });
    }
  }, [user]);

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...form.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter(s => s !== skill) });

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/users/profile', form);
      await refreshUser();
      toast.success('Profile updated!');
      setEditing(false);
    } catch { toast.error('Update failed'); } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      await api.put('/auth/update-password', pwForm);
      toast.success('Password updated!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setChangingPw(false); }
  };

  if (!user) return null;

  return (
    <Layout>
      <div className="max-w-2xl">
        {/* Header */}
        <div className="card p-8 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
                style={{ background: 'linear-gradient(135deg,var(--navy),var(--navy-light))', color: 'var(--gold)' }}>
                {user.name?.charAt(0)}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--navy)' }}>{user.name}</h1>
                <p className="text-slate-500 text-sm">{user.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="badge capitalize" style={{ background: 'rgba(201,168,76,0.12)', color: 'var(--gold)' }}>{user.role}</span>
                  {user.registrationNumber && <span className="text-xs text-slate-400">{user.registrationNumber}</span>}
                  {user.profileComplete && <span className="badge" style={{ background: 'rgba(34,197,94,0.1)', color: '#16a34a' }}>✓ Complete</span>}
                </div>
              </div>
            </div>
            <button onClick={() => setEditing(!editing)} className={editing ? 'btn-outline text-sm' : 'btn-primary text-sm'}>
              {editing ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit Profile</>}
            </button>
          </div>
        </div>

        {/* Profile form */}
        <div className="card p-8 mb-6">
          <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Profile Information</h2>
          <div className="space-y-4">
            {[
              { label: 'Full Name', key: 'name', icon: null },
              { label: 'Bio', key: 'bio', textarea: true },
              { label: 'Current Role', key: 'currentRole', icon: Briefcase },
              { label: 'Current Company', key: 'currentCompany', icon: Briefcase },
              { label: 'Location', key: 'location', icon: MapPin },
              { label: 'Mobile', key: 'mobile', icon: Phone },
              { label: 'LinkedIn URL', key: 'linkedIn', icon: Link2 },
              { label: 'Department', key: 'department', icon: GraduationCap },
              { label: 'Degree', key: 'degree' },
              { label: 'Graduation Year', key: 'graduationYear', type: 'number' },
            ].map(({ label, key, textarea, icon: Icon, type }) => (
              <div key={key}>
                <label className="block text-xs font-medium mb-1 text-slate-500 uppercase tracking-wide">{label}</label>
                {editing ? (
                  textarea ? (
                    <textarea className="input-field" rows={3} value={form[key] || ''} onChange={e => setForm({...form, [key]: e.target.value})} />
                  ) : (
                    <input type={type || 'text'} className="input-field" value={form[key] || ''} onChange={e => setForm({...form, [key]: e.target.value})} />
                  )
                ) : (
                  <p className="text-sm py-2 px-3 rounded-lg bg-slate-50 text-slate-700 min-h-[38px]">
                    {form[key] || <span className="text-slate-300 italic">Not set</span>}
                  </p>
                )}
              </div>
            ))}

            {/* Skills */}
            <div>
              <label className="block text-xs font-medium mb-1 text-slate-500 uppercase tracking-wide">Skills</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.skills?.map(s => (
                  <span key={s} className="badge flex items-center gap-1" style={{ background: 'rgba(201,168,76,0.1)', color: 'var(--gold)' }}>
                    {s}
                    {editing && <button onClick={() => removeSkill(s)} className="ml-1 hover:text-red-500"><X size={11} /></button>}
                  </span>
                ))}
              </div>
              {editing && (
                <div className="flex gap-2">
                  <input className="input-field flex-1" placeholder="Add skill..." value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                  <button onClick={addSkill} className="btn-primary px-4 text-sm">Add</button>
                </div>
              )}
            </div>
          </div>

          {editing && (
            <button onClick={handleSave} disabled={loading} className="btn-primary mt-6 flex items-center gap-2">
              <Save size={15} /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>

        {/* Change password */}
        <div className="card p-8">
          <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1 text-slate-500 uppercase tracking-wide">Current Password</label>
              <input type="password" className="input-field" value={pwForm.currentPassword} onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-slate-500 uppercase tracking-wide">New Password</label>
              <input type="password" className="input-field" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword: e.target.value})} required minLength={6} />
            </div>
            <button type="submit" className="btn-primary text-sm" disabled={changingPw}>
              {changingPw ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
