// src/components/Topbar.jsx
import { useAuth } from '../context/AuthContext';

export default function Topbar({ title, subtitle }) {
  const { user } = useAuth();
  const now = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  return (
    <header style={{
      background: 'var(--bg-800)', borderBottom: '1px solid var(--steel)',
      padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div>
        <h1 style={{ fontFamily: 'Barlow Condensed', fontSize: 26, fontWeight: 800, margin: 0, color: '#fff', letterSpacing: 1 }}>
          {title}
        </h1>
        {subtitle && <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{subtitle}</p>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>{now}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 800, fontSize: 14, fontFamily: 'Barlow Condensed' }}>
            {(user?.username || user?.email || 'A')[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.username || 'Admin'}</div>
            <div style={{ fontSize: 10, color: 'var(--lime)', textTransform: 'uppercase', letterSpacing: 1 }}>{user?.role || 'admin'}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
