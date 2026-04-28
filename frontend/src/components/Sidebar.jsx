// src/components/Sidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, UserCheck, CalendarCheck,
  Dumbbell, CreditCard, Activity, Brain, LogOut, Zap
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/members',     label: 'Members',      icon: Users },
  { to: '/trainers',    label: 'Trainers',     icon: UserCheck },
  { to: '/attendance',  label: 'Attendance',   icon: CalendarCheck },
  { to: '/equipment',   label: 'Equipment',    icon: Dumbbell },
  { to: '/payments',    label: 'Payments',     icon: CreditCard },
  { to: '/activity',    label: 'Activity Log', icon: Activity },
  { to: '/ml',          label: 'ML Predict',   icon: Brain },
];

export default function Sidebar({ memberCount }) {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid var(--steel)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: 'var(--lime)', borderRadius: 8, padding: '4px 8px' }}>
            <Zap size={18} color="#000" fill="#000" />
          </div>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed', fontSize: 20, fontWeight: 800, color: 'var(--lime)', letterSpacing: 1 }}>
              IRONFLOW
            </div>
            <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase' }}>
              GYM SYSTEM
            </div>
          </div>
        </div>
      </div>

      {/* Member count badge */}
      <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--steel)' }}>
        <div style={{ background: 'rgba(200,240,0,0.08)', border: '1px solid rgba(200,240,0,0.2)', borderRadius: 8, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Total Members</span>
          <span style={{ fontFamily: 'Barlow Condensed', fontSize: 22, fontWeight: 700, color: 'var(--lime)' }}>{memberCount}</span>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 8, marginBottom: 2,
              textDecoration: 'none', fontSize: 14, fontWeight: 500,
              transition: 'all 0.15s',
              background: isActive ? 'rgba(200,240,0,0.12)' : 'transparent',
              color:      isActive ? 'var(--lime)'           : 'var(--muted)',
              borderLeft: isActive ? '3px solid var(--lime)' : '3px solid transparent',
            })}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid var(--steel)' }}>
        <button onClick={handleLogout} className="btn-ghost" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: 13 }}>
          <LogOut size={14} /> Logout
        </button>
      </div>
    </aside>
  );
}
