import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Calendar, BookOpen, Megaphone,
  UserSearch, GraduationCap, Settings, LogOut, ChevronRight, Award
} from 'lucide-react';

const navItems = {
  admin: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/users', icon: Users, label: 'Manage Users' },
    { to: '/registrations', icon: GraduationCap, label: 'Reg Numbers' },
    { to: '/events', icon: Calendar, label: 'Events' },
    { to: '/mentorships', icon: BookOpen, label: 'Mentorships' },
    { to: '/announcements', icon: Megaphone, label: 'Announcements' },
  ],
  alumni: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/alumni-directory', icon: UserSearch, label: 'Alumni Directory' },
    { to: '/events', icon: Calendar, label: 'Events' },
    { to: '/mentorship', icon: BookOpen, label: 'Mentorship' },
    { to: '/announcements', icon: Megaphone, label: 'News & Updates' },
    { to: '/profile', icon: Settings, label: 'My Profile' },
  ],
  student: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/alumni-directory', icon: UserSearch, label: 'Alumni Directory' },
    { to: '/events', icon: Calendar, label: 'Events' },
    { to: '/mentorship', icon: BookOpen, label: 'Find Mentor' },
    { to: '/announcements', icon: Megaphone, label: 'News & Updates' },
    { to: '/profile', icon: Settings, label: 'My Profile' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = navItems[user?.role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="w-64 min-h-screen bg-navy flex flex-col py-6 px-4 fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="mb-8 px-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)' }}>
            <Award size={20} color="#0f1f3d" />
          </div>
          <div>
            <p className="font-display text-white font-semibold text-sm leading-tight">Alumni</p>
            <p className="font-display text-yellow-400 font-semibold text-sm leading-tight">Connect</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="mb-6 px-2 py-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c97a)', color: '#0f1f3d' }}>
            {user?.name?.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs capitalize" style={{ color: '#c9a84c' }}>{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={17} />
            <span className="text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button onClick={handleLogout} className="sidebar-link mt-4 w-full text-left">
        <LogOut size={17} />
        <span className="text-sm">Sign Out</span>
      </button>
    </aside>
  );
}
