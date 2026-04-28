// src/pages/Login.jsx — Role-based login page
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Eye, EyeOff } from 'lucide-react';

const DEMO_USERS = {
  admin:   { username: 'admin',        email: 'admin@ironflow.com',  role: 'admin',   password: 'admin123' },
  trainer: { username: 'rahul.trainer', email: 'rahul.t@ironflow.com', role: 'trainer', password: 'trainer123' },
  member:  { username: 'arjun.member',  email: 'arjun@gmail.com',      role: 'member',  password: 'member123' },
};

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [role, setRole]     = useState('admin');
  const [showPw, setShowPw] = useState(false);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      const user = Object.values(DEMO_USERS).find(u => u.email === form.email && u.password === form.password);
      if (user) {
        login(user);
        navigate('/dashboard');
      } else {
        setError('Invalid email or password. Use the demo credentials below.');
      }
      setLoading(false);
    }, 800);
  };

  const fillDemo = (r) => {
    setRole(r);
    setForm({ email: DEMO_USERS[r].email, password: DEMO_USERS[r].password });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {/* Background grid */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(var(--steel) 1px, transparent 1px), linear-gradient(90deg, var(--steel) 1px, transparent 1px)', backgroundSize: '60px 60px', opacity: 0.08 }} />

      <div style={{ position: 'relative', width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ background: 'var(--lime)', borderRadius: 10, padding: '8px 12px' }}>
              <Zap size={24} color="#000" fill="#000" />
            </div>
            <div style={{ fontFamily: 'Barlow Condensed', fontSize: 36, fontWeight: 800, color: 'var(--lime)', letterSpacing: 2 }}>
              IRONFLOW
            </div>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>Gym Management System</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ fontFamily: 'Barlow Condensed', fontSize: 24, fontWeight: 700, marginBottom: 4, color: '#fff' }}>
            Welcome back
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 24 }}>Sign in to your account</p>

          {/* Role tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            {['admin', 'trainer', 'member'].map(r => (
              <button
                key={r}
                onClick={() => fillDemo(r)}
                style={{
                  flex: 1, padding: '7px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                  fontFamily: 'Barlow Condensed', fontSize: 14, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase',
                  background: role === r ? 'var(--lime)' : 'var(--bg-600)',
                  color:      role === r ? '#000'         : 'var(--muted)',
                  transition: 'all 0.15s',
                }}
              >{r}</button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Email</label>
              <input className="input-field" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@ironflow.com" required />
            </div>
            <div style={{ marginBottom: 8 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input className="input-field" type={showPw ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div style={{ color: '#ff6666', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: '#2e0000', borderRadius: 6, border: '1px solid #5a0000' }}>{error}</div>}

            <button className="btn-lime" type="submit" disabled={loading} style={{ width: '100%', padding: '12px 0', fontSize: 16, marginTop: 8 }}>
              {loading ? 'Signing in...' : 'SIGN IN'}
            </button>
          </form>

          {/* Demo hint */}
          <div style={{ marginTop: 20, padding: 14, background: 'var(--bg-700)', borderRadius: 8, fontSize: 12, color: 'var(--muted)' }}>
            <div style={{ fontWeight: 600, color: '#fff', marginBottom: 6 }}>Demo Credentials:</div>
            {Object.entries(DEMO_USERS).map(([r, u]) => (
              <div key={r} style={{ marginBottom: 2 }}>
                <span style={{ color: 'var(--lime)', textTransform: 'uppercase', letterSpacing: 1 }}>{r}</span>
                {' — '}{u.email} / {u.password}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
