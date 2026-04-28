// src/pages/Attendance.jsx — Attendance table + heatmap calendar
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { ATTENDANCE, MEMBERS } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { CheckCircle, Clock } from 'lucide-react';

// Build heatmap data for a member (last 35 days)
function buildHeatmap(memberId, attendance) {
  const map = {};
  attendance.filter(a => a.member_id === memberId).forEach(a => { map[a.date] = true; });
  const days = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days.push({ date: key, active: !!map[key], label: d.toLocaleDateString('en-IN', { day:'numeric', month:'short' }) });
  }
  return days;
}

export default function Attendance() {
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState(1);
  const [checkInId, setCheckInId] = useState('');

  useEffect(() => { setTimeout(() => { setRecords(ATTENDANCE); setLoading(false); }, 700); }, []);

  const heatmap = buildHeatmap(selectedMember, records);
  const todayRecords = records.filter(r => r.date === new Date().toISOString().split('T')[0]);

  const handleCheckIn = () => {
    const id = parseInt(checkInId);
    if (!id || !MEMBERS.find(m => m.member_id === id)) { showToast('Invalid member ID', 'error'); return; }
    const today = new Date().toISOString().split('T')[0];
    if (records.find(r => r.member_id === id && r.date === today)) { showToast('Already checked in today', 'error'); return; }
    const member = MEMBERS.find(m => m.member_id === id);
    const now = new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
    setRecords(prev => [...prev, { attendance_id: prev.length + 1, member_id: id, member_name: member.name, date: today, check_in_time: now, check_out_time: null }]);
    showToast(`${member.name} checked in!`, 'success');
    setCheckInId('');
  };

  return (
    <Layout title="ATTENDANCE" subtitle="Track daily gym check-ins">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Left: today + history */}
        <div>
          {/* Quick Check-in */}
          <div className="card" style={{ marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Member ID — Quick Check-In</label>
              <input className="input-field" type="number" placeholder="Enter member ID (1-10)..." value={checkInId} onChange={e => setCheckInId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCheckIn()} />
            </div>
            <button className="btn-lime" onClick={handleCheckIn} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 20px' }}>
              <CheckCircle size={15} /> CHECK IN
            </button>
          </div>

          {/* Today's attendance */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 18, fontWeight: 700, marginBottom: 14, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} color="var(--lime)" /> TODAY'S CHECK-INS
              <span style={{ marginLeft: 'auto', background: 'var(--lime)', color: '#000', borderRadius: 20, padding: '2px 10px', fontSize: 14, fontWeight: 800 }}>{todayRecords.length}</span>
            </h3>
            {loading ? <div className="skeleton" style={{ height: 80 }} /> : (
              todayRecords.length === 0
                ? <div style={{ color: 'var(--muted)', textAlign: 'center', padding: 20 }}>No check-ins yet today</div>
                : <table className="data-table">
                    <thead><tr><th>Member</th><th>Check In</th><th>Check Out</th></tr></thead>
                    <tbody>
                      {todayRecords.map(r => (
                        <tr key={r.attendance_id}>
                          <td style={{ fontWeight: 600 }}>{r.member_name}</td>
                          <td style={{ color: 'var(--lime)', fontWeight: 700 }}>{r.check_in_time}</td>
                          <td style={{ color: 'var(--muted)' }}>{r.check_out_time || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
            )}
          </div>

          {/* Full history */}
          <div className="card">
            <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 18, fontWeight: 700, marginBottom: 14, color: '#fff' }}>RECENT HISTORY</h3>
            <table className="data-table">
              <thead><tr><th>Member</th><th>Date</th><th>In</th><th>Out</th></tr></thead>
              <tbody>
                {loading ? Array(6).fill(0).map((_, i) => (
                  <tr key={i}>{Array(4).fill(0).map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
                )) : records.slice().reverse().slice(0, 10).map(r => (
                  <tr key={r.attendance_id}>
                    <td style={{ fontWeight: 600 }}>{r.member_name}</td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{r.date}</td>
                    <td style={{ color: 'var(--lime)', fontWeight: 600 }}>{r.check_in_time}</td>
                    <td style={{ color: 'var(--muted)' }}>{r.check_out_time || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Heatmap */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 18, fontWeight: 700, marginBottom: 12, color: '#fff' }}>ATTENDANCE HEATMAP</h3>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, display: 'block', marginBottom: 6 }}>Select Member</label>
            <select className="input-field" value={selectedMember} onChange={e => setSelectedMember(parseInt(e.target.value))}>
              {MEMBERS.map(m => <option key={m.member_id} value={m.member_id}>#{m.member_id} — {m.name}</option>)}
            </select>
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>Last 35 days</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
            {['M','T','W','T','F','S','S'].map((d, i) => (
              <div key={i} style={{ textAlign: 'center', fontSize: 10, color: 'var(--muted)', fontWeight: 600, paddingBottom: 4 }}>{d}</div>
            ))}
            {heatmap.map(day => (
              <div key={day.date} title={`${day.label} — ${day.active ? 'Present' : 'Absent'}`}
                style={{ aspectRatio: '1', borderRadius: 4, background: day.active ? 'var(--lime)' : 'var(--bg-600)', cursor: 'default', transition: 'transform 0.1s' }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center', fontSize: 11, color: 'var(--muted)' }}>
            <div style={{ width: 14, height: 14, borderRadius: 3, background: 'var(--bg-600)' }} /> Absent
            <div style={{ width: 14, height: 14, borderRadius: 3, background: 'var(--lime)' }} /> Present
            <span style={{ marginLeft: 'auto', color: 'var(--lime)', fontWeight: 700 }}>
              {heatmap.filter(d => d.active).length} / 35 days
            </span>
          </div>
        </div>
      </div>
    </Layout>
  );
}
