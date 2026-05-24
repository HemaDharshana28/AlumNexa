import { Link } from 'react-router-dom';
import { Award, Users, Calendar, BookOpen, ArrowRight, CheckCircle } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--cream)' }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 bg-white shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)' }}>
            <Award size={20} color="#0f1f3d" />
          </div>
          <span className="font-display font-bold text-xl" style={{ color: 'var(--navy)' }}>AlumniConnect</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-outline text-sm">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm">Join Now</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center py-24 px-8" style={{ background: 'linear-gradient(180deg, var(--navy) 0%, var(--navy-light) 100%)' }}>
        <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase" style={{ background: 'rgba(201,168,76,0.15)', color: 'var(--gold)' }}>
          Your Alumni Network
        </div>
        <h1 className="font-display text-5xl font-bold text-white mb-6 max-w-3xl mx-auto leading-tight">
          Bridging <span style={{ color: 'var(--gold)' }}>Alumni,</span> Students & Institution
        </h1>
        <p className="text-lg max-w-xl mx-auto mb-10" style={{ color: 'rgba(255,255,255,0.7)' }}>
          Connect with graduates, access mentorship, attend events, and grow your professional network — all in one secure platform.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary flex items-center gap-2">
            Get Started <ArrowRight size={16} />
          </Link>
          <Link to="/login" className="text-white text-sm hover:text-yellow-400 transition-colors">
            Existing Member? Sign In
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16">
          {[['10K+', 'Alumni'], ['500+', 'Mentors'], ['200+', 'Events']].map(([num, label]) => (
            <div key={label} className="text-center">
              <div className="font-display text-3xl font-bold" style={{ color: 'var(--gold)' }}>{num}</div>
              <div className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-center mb-3" style={{ color: 'var(--navy)' }}>
            Everything You Need
          </h2>
          <p className="text-center mb-12 text-slate-500">A complete platform for alumni engagement and student growth</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Users, title: 'Alumni Directory', desc: 'Search and connect with graduates across departments and years.' },
              { icon: BookOpen, title: 'Mentorship', desc: 'Students can request mentorship from experienced alumni.' },
              { icon: Calendar, title: 'Events', desc: 'Reunions, webinars, and networking events all in one place.' },
              { icon: CheckCircle, title: 'Secure Access', desc: 'Admin-verified registration ensures only authenticated alumni join.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(201,168,76,0.12)' }}>
                  <Icon size={22} style={{ color: 'var(--gold)' }} />
                </div>
                <h3 className="font-semibold mb-2" style={{ color: 'var(--navy)' }}>{title}</h3>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-8 text-center" style={{ background: 'var(--navy)' }}>
        <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to Connect?</h2>
        <p className="text-slate-400 mb-8">Join thousands of alumni already on the platform.</p>
        <Link to="/register" className="btn-primary inline-flex items-center gap-2">
          Register as Alumni <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="text-center py-6 text-sm text-slate-400">
        © 2024 AlumniConnect. All rights reserved.
      </footer>
    </div>
  );
}
