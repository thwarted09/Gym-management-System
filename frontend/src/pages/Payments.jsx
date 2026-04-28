// src/pages/Payments.jsx
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { PAYMENTS } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { CreditCard, AlertCircle } from 'lucide-react';

const statusBadge = s => {
  const map = { Paid:'badge-green', Pending:'badge-yellow', Failed:'badge-red', Refunded:'badge-blue' };
  return <span className={`badge ${map[s]||'badge-yellow'}`}>{s}</span>;
};
const methodIcon = m => ({ UPI:'📱', Cash:'💵', Card:'💳', 'Bank Transfer':'🏦' }[m] || '💰');

export default function Payments() {
  const { showToast } = useToast();
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatus] = useState('All');
  const [methodFilter, setMethod] = useState('All');

  useEffect(() => { setTimeout(() => { setData(PAYMENTS); setLoading(false); }, 700); }, []);

  const filtered = data.filter(p =>
    (statusFilter === 'All' || p.status === statusFilter) &&
    (methodFilter === 'All' || p.method === methodFilter)
  );

  const totalRevenue  = data.filter(p => p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  const totalPending  = data.filter(p => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
  const overdueCount  = data.filter(p => p.status !== 'Paid' && p.due_date < new Date().toISOString().split('T')[0]).length;

  const markPaid = (id) => {
    setData(prev => prev.map(p => p.payment_id === id ? { ...p, status: 'Paid' } : p));
    showToast('Payment marked as paid', 'success');
  };

  return (
    <Layout title="PAYMENTS" subtitle="Subscription plans, dues, and payment history">
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Confirmed Revenue', value: `₹${totalRevenue.toLocaleString()}`, color: 'var(--lime)' },
          { label: 'Pending Amount',          value: `₹${totalPending.toLocaleString()}`, color: '#ffd966'     },
          { label: 'Overdue Payments',        value: overdueCount,                        color: '#ff6666'     },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ textAlign: 'center', padding: '18px 12px' }}>
            <div style={{ fontFamily: 'Barlow Condensed', fontSize: 36, fontWeight: 800, color }}>{value}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        {['All','Paid','Pending','Failed'].map(s => (
          <button key={s} onClick={() => setStatus(s)}
            style={{ padding:'7px 14px', borderRadius:8, border:'none', cursor:'pointer', fontSize:13, fontWeight:600,
              background: statusFilter===s ? 'var(--lime)' : 'var(--bg-600)', color: statusFilter===s ? '#000':'var(--muted)' }}>
            {s}
          </button>
        ))}
        <select className="input-field" value={methodFilter} onChange={e => setMethod(e.target.value)} style={{ width:160, marginLeft:'auto' }}>
          {['All','UPI','Cash','Card','Bank Transfer'].map(o => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Member</th><th>Plan</th><th>Amount</th>
              <th>Method</th><th>Date</th><th>Due Date</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? Array(6).fill(0).map((_, i) => (
              <tr key={i}>{Array(9).fill(0).map((_,j) => <td key={j}><div className="skeleton" style={{height:16,width:'80%'}} /></td>)}</tr>
            )) : filtered.map(p => {
              const isOverdue = p.status !== 'Paid' && p.due_date < new Date().toISOString().split('T')[0];
              return (
                <tr key={p.payment_id}>
                  <td style={{ color:'var(--muted)', fontSize:12 }}>#{p.payment_id}</td>
                  <td>
                    <div style={{ fontWeight:600 }}>{p.member_name}</div>
                  </td>
                  <td><span className="badge badge-lime">{p.plan_name}</span></td>
                  <td style={{ fontFamily:'Barlow Condensed', fontSize:17, fontWeight:700, color:'var(--lime)' }}>₹{p.amount.toLocaleString()}</td>
                  <td style={{ fontSize:13 }}>{methodIcon(p.method)} {p.method}</td>
                  <td style={{ color:'var(--muted)', fontSize:13 }}>{p.payment_date}</td>
                  <td>
                    <span style={{ color: isOverdue ? '#ff6666':'var(--muted)', fontSize:13, fontWeight: isOverdue ? 700:400 }}>
                      {isOverdue && <AlertCircle size={12} style={{marginRight:4,display:'inline'}} />}
                      {p.due_date}
                    </span>
                  </td>
                  <td>{statusBadge(p.status)}</td>
                  <td>
                    {p.status !== 'Paid' && (
                      <button onClick={() => markPaid(p.payment_id)}
                        style={{ background:'var(--bg-600)', border:'1px solid #2a5a00', borderRadius:6, padding:'4px 10px', cursor:'pointer', color:'var(--lime)', fontSize:12, fontWeight:600 }}>
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
