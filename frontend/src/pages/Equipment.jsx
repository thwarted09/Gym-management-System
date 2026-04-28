// src/pages/Equipment.jsx
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { EQUIPMENT } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { Wrench, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const CONDITION_CONFIG = {
  'Good':           { color: '#c8f000', bg: '#1a2600', icon: CheckCircle,   badge: 'badge-lime'   },
  'Fair':           { color: '#ffd966', bg: '#2e2000', icon: AlertTriangle, badge: 'badge-yellow' },
  'Poor':           { color: '#ff9944', bg: '#2e1500', icon: AlertTriangle, badge: 'badge-red'    },
  'Out of Service': { color: '#ff4444', bg: '#2e0000', icon: XCircle,       badge: 'badge-red'    },
};

const CATEGORIES = ['All', 'Cardio', 'Strength', 'Flexibility'];

export default function Equipment() {
  const { showToast } = useToast();
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCat]   = useState('All');
  const [condFilter, setCond] = useState('All');

  useEffect(() => { setTimeout(() => { setData(EQUIPMENT); setLoading(false); }, 700); }, []);

  const filtered = data.filter(e =>
    (catFilter  === 'All' || e.category === catFilter) &&
    (condFilter === 'All' || e.condition_status === condFilter)
  );

  const handleMaintenance = (id) => {
    setData(prev => prev.map(e => e.equipment_id === id
      ? { ...e, condition_status: 'Good', last_maintenance: new Date().toISOString().split('T')[0], days_since_maintenance: 0 }
      : e
    ));
    showToast('Maintenance logged successfully', 'success');
  };

  const alerts = data.filter(e => e.condition_status === 'Poor' || e.condition_status === 'Out of Service' || e.days_since > 90).length;

  return (
    <Layout title="EQUIPMENT" subtitle="Inventory status and maintenance tracking">
      {/* Summary bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total',         value: data.length,                                                       color: '#fff'      },
          { label: 'Good',          value: data.filter(e => e.condition_status === 'Good').length,             color: '#c8f000'  },
          { label: 'Needs Attention',value: data.filter(e => ['Fair','Poor'].includes(e.condition_status)).length, color: '#ffd966' },
          { label: 'Out of Service',value: data.filter(e => e.condition_status === 'Out of Service').length,   color: '#ff4444'  },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ textAlign: 'center', padding: '14px 10px' }}>
            <div style={{ fontFamily: 'Barlow Condensed', fontSize: 36, fontWeight: 800, color }}>{value}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)}
            style={{ padding: '7px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
              background: catFilter === c ? 'var(--lime)' : 'var(--bg-600)', color: catFilter === c ? '#000' : 'var(--muted)' }}>
            {c}
          </button>
        ))}
        <select className="input-field" value={condFilter} onChange={e => setCond(e.target.value)} style={{ width: 160, marginLeft: 'auto' }}>
          {['All','Good','Fair','Poor','Out of Service'].map(o => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Equipment Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {loading ? Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 12 }} />)
        : filtered.map(e => {
          const cfg = CONDITION_CONFIG[e.condition_status] || CONDITION_CONFIG['Good'];
          const Icon = cfg.icon;
          const overdue = e.days_since > 90;
          return (
            <div key={e.equipment_id} className="card" style={{ borderColor: overdue ? '#5a2000' : 'var(--steel)', position: 'relative' }}>
              {overdue && (
                <div style={{ position: 'absolute', top: 10, right: 10 }}>
                  <span className="badge badge-red">OVERDUE</span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ background: cfg.bg, borderRadius: 10, padding: 10 }}>
                  <Icon size={20} color={cfg.color} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{e.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{e.category}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                <div style={{ background: 'var(--bg-700)', borderRadius: 6, padding: '8px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 2 }}>LAST MAINTENANCE</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{e.last_maintenance}</div>
                </div>
                <div style={{ background: 'var(--bg-700)', borderRadius: 6, padding: '8px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 2 }}>DAYS SINCE</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: e.days_since > 90 ? '#ff6666' : '#fff' }}>{e.days_since}d</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`badge ${cfg.badge}`}>{e.condition_status}</span>
                <button onClick={() => handleMaintenance(e.equipment_id)}
                  style={{ background: 'var(--bg-600)', border: '1px solid var(--steel)', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', color: 'var(--lime)', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Wrench size={11} /> Log Service
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
