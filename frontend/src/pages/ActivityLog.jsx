// src/pages/ActivityLog.jsx — Real-time DB audit feed with expandable rows
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { ACTIVITY_LOG } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { Activity, ChevronDown, ChevronRight, Zap } from 'lucide-react';

const ACTION_CONFIG = {
  INSERT: { badge: 'badge-green',  label: 'INSERT', color: '#6ddd00' },
  UPDATE: { badge: 'badge-blue',   label: 'UPDATE', color: '#4db8ff' },
  DELETE: { badge: 'badge-red',    label: 'DELETE', color: '#ff6666' },
};

function DiffView({ old_value, new_value }) {
  const oldObj = old_value || {};
  const newObj = new_value || {};
  const keys   = [...new Set([...Object.keys(oldObj), ...Object.keys(newObj)])];
  return (
    <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 14, fontFamily: 'monospace', fontSize: 12 }}>
      {keys.map(k => {
        const changed = JSON.stringify(oldObj[k]) !== JSON.stringify(newObj[k]);
        return (
          <div key={k} style={{ marginBottom: 4 }}>
            <span style={{ color: 'var(--muted)' }}>{k}: </span>
            {oldObj[k] !== undefined && (
              <span style={{ color: '#ff6666', textDecoration: 'line-through', marginRight: 8 }}>
                {JSON.stringify(oldObj[k])}
              </span>
            )}
            {newObj[k] !== undefined && (
              <span style={{ color: '#6ddd00' }}>{JSON.stringify(newObj[k])}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ActivityLog() {
  const { showToast } = useToast();
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(new Set());
  const [actionFilter, setAction] = useState('All');
  const [tableFilter,  setTable]  = useState('All');

  useEffect(() => { setTimeout(() => { setLogs(ACTIVITY_LOG); setLoading(false); }, 700); }, []);

  const toggle = (id) => setExpanded(prev => {
    const s = new Set(prev);
    s.has(id) ? s.delete(id) : s.add(id);
    return s;
  });

  const simulate = () => {
    const ops = [
      { log_id: Date.now(),   action_type:'INSERT', table_name:'members',    record_id:99, changed_by:'admin',  timestamp: new Date().toISOString(), old_value:null, new_value:{ name:'Demo User', plan:'Basic' } },
      { log_id: Date.now()+1, action_type:'UPDATE', table_name:'payments',   record_id:55, changed_by:'system', timestamp: new Date().toISOString(), old_value:{ status:'Pending' }, new_value:{ status:'Paid' } },
      { log_id: Date.now()+2, action_type:'INSERT', table_name:'attendance', record_id:20, changed_by:'system', timestamp: new Date().toISOString(), old_value:null, new_value:{ member_id:3, date: new Date().toISOString().split('T')[0] } },
      { log_id: Date.now()+3, action_type:'UPDATE', table_name:'members',    record_id:99, changed_by:'admin',  timestamp: new Date().toISOString(), old_value:{ status:'Active' }, new_value:{ status:'Inactive' } },
      { log_id: Date.now()+4, action_type:'DELETE', table_name:'members',    record_id:99, changed_by:'admin',  timestamp: new Date().toISOString(), old_value:{ name:'Demo User', email:'demo@test.com' }, new_value:null },
    ];
    setLogs(prev => [...ops, ...prev]);
    showToast('5 simulated operations added to log', 'success');
  };

  const filtered = logs.filter(l =>
    (actionFilter === 'All' || l.action_type === actionFilter) &&
    (tableFilter  === 'All' || l.table_name  === tableFilter)
  );

  const tables = ['All', ...new Set(logs.map(l => l.table_name))];

  return (
    <Layout title="ACTIVITY LOG" subtitle="Database audit trail — all INSERT / UPDATE / DELETE operations">
      {/* Toolbar */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        {['All','INSERT','UPDATE','DELETE'].map(a => (
          <button key={a} onClick={() => setAction(a)}
            style={{ padding:'7px 14px', borderRadius:8, border:'none', cursor:'pointer', fontSize:13, fontWeight:600,
              background: actionFilter===a ? 'var(--lime)':'var(--bg-600)', color: actionFilter===a ? '#000':'var(--muted)' }}>
            {a}
          </button>
        ))}
        <select className="input-field" value={tableFilter} onChange={e => setTable(e.target.value)} style={{ width:150 }}>
          {tables.map(t => <option key={t}>{t}</option>)}
        </select>
        <button onClick={simulate} className="btn-lime" style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6 }}>
          <Zap size={14} /> SIMULATE 5 OPS
        </button>
      </div>

      {/* Log Feed */}
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {loading ? Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height:60, borderRadius:10 }} />)
        : filtered.length === 0
          ? <div style={{ textAlign:'center', color:'var(--muted)', padding:40 }}>No activity records found</div>
          : filtered.map(log => {
            const cfg  = ACTION_CONFIG[log.action_type] || ACTION_CONFIG.INSERT;
            const open = expanded.has(log.log_id);
            return (
              <div key={log.log_id} className="card" style={{ padding:'14px 18px', cursor:'pointer', borderColor: open ? cfg.color : 'var(--steel)', transition:'border-color 0.2s' }}
                onClick={() => toggle(log.log_id)}>
                <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                  {open ? <ChevronDown size={16} color="var(--muted)" /> : <ChevronRight size={16} color="var(--muted)" />}
                  <span className={`badge ${cfg.badge}`}>{log.action_type}</span>
                  <span style={{ fontWeight:600, fontSize:14 }}>{log.table_name}</span>
                  <span style={{ fontSize:12, color:'var(--muted)' }}>record #{log.record_id}</span>
                  <span style={{ marginLeft:'auto', fontSize:11, color:'var(--muted)' }}>
                    by <span style={{ color:'#fff', fontWeight:600 }}>{log.changed_by}</span>
                    {' · '}{new Date(log.timestamp).toLocaleString('en-IN')}
                  </span>
                </div>
                {open && (
                  <div style={{ marginTop:14, paddingTop:14, borderTop:'1px solid var(--steel)' }} onClick={e => e.stopPropagation()}>
                    <div style={{ fontSize:12, color:'var(--muted)', marginBottom:8, textTransform:'uppercase', letterSpacing:1 }}>Changes (old → new)</div>
                    <DiffView old_value={log.old_value} new_value={log.new_value} />
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </Layout>
  );
}
