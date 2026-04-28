// src/pages/Trainers.jsx
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { TRAINERS, MEMBERS } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { UserCheck, Star, DollarSign, Users } from 'lucide-react';

export default function Trainers() {
  const { showToast } = useToast();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => { setTimeout(() => { setTrainers(TRAINERS); setLoading(false); }, 700); }, []);

  const assignedMembers = selected
    ? MEMBERS.filter(m => [
        [1,[1,3,7]], [2,[2,4,6,8]], [3,[5,9]], [4,[10]]
      ].find(([tid]) => tid === selected)?.[1]?.includes(m.member_id))
    : [];

  return (
    <Layout title="TRAINERS" subtitle="Trainer roster and member assignments">
      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: 20 }}>
        {/* Trainer Cards */}
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {loading ? Array(4).fill(0).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 160, borderRadius: 12 }} />
            )) : trainers.map(t => (
              <div key={t.trainer_id} className="card" onClick={() => setSelected(selected === t.trainer_id ? null : t.trainer_id)}
                style={{ cursor: 'pointer', borderColor: selected === t.trainer_id ? 'var(--lime)' : 'var(--steel)', transition: 'all 0.2s' }}>
                {/* Avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(200,240,0,0.15)', border: '2px solid var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Barlow Condensed', fontSize: 20, fontWeight: 800, color: 'var(--lime)' }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--lime)' }}>{t.specialization}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                  {[
                    { icon: Star,       label: 'Exp',     value: `${t.experience_years}y` },
                    { icon: Users,      label: 'Members', value: t.assigned_members_count },
                    { icon: DollarSign, label: 'Salary',  value: `₹${(t.salary/1000).toFixed(0)}k` },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} style={{ background: 'var(--bg-700)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                      <Icon size={12} color="var(--muted)" style={{ marginBottom: 2 }} />
                      <div style={{ fontSize: 16, fontFamily: 'Barlow Condensed', fontWeight: 700, color: '#fff' }}>{value}</div>
                      <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
                    </div>
                  ))}
                </div>
                {selected === t.trainer_id && (
                  <div style={{ marginTop: 10, fontSize: 11, color: 'var(--lime)', textAlign: 'center' }}>↑ Click to view assigned members</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Assigned Members Panel */}
        {selected && (
          <div className="card">
            <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 18, fontWeight: 700, marginBottom: 16, color: '#fff' }}>
              ASSIGNED MEMBERS — {trainers.find(t => t.trainer_id === selected)?.name}
            </h3>
            {assignedMembers.length === 0 ? (
              <div style={{ color: 'var(--muted)', fontSize: 14, textAlign: 'center', padding: 30 }}>No members assigned</div>
            ) : (
              <table className="data-table">
                <thead><tr><th>Member</th><th>Plan</th><th>BMI</th><th>Status</th></tr></thead>
                <tbody>
                  {assignedMembers.map(m => (
                    <tr key={m.member_id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{m.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{m.email}</div>
                      </td>
                      <td><span className="badge badge-lime">{m.plan_type}</span></td>
                      <td style={{ fontWeight: 700, color: m.bmi > 25 ? '#ffd966' : 'var(--lime)' }}>{m.bmi}</td>
                      <td><span className={`badge ${m.status === 'Active' ? 'badge-green' : 'badge-red'}`}>{m.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
