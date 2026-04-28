// src/pages/Members.jsx — Sortable, searchable, paginated member table with add/edit modal
import { useState, useEffect, useMemo } from 'react';
import Layout from '../components/Layout';
import { MEMBERS } from '../data/mockData';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, Trash2, ChevronUp, ChevronDown, X } from 'lucide-react';

const PAGE_SIZE = 6;
const PLANS = ['All', 'Basic', 'Standard', 'Premium', 'Elite'];
const STATUSES = ['All', 'Active', 'Inactive', 'Expired'];

const statusBadge = (s) => {
  const map = { Active: 'badge-lime', Inactive: 'badge-yellow', Expired: 'badge-red' };
  return <span className={`badge ${map[s] || 'badge-yellow'}`}>{s}</span>;
};

const bmiColor = (bmi) => {
  if (!bmi) return '#888';
  if (bmi < 18.5) return '#4db8ff';
  if (bmi < 25)   return '#c8f000';
  if (bmi < 30)   return '#ffd966';
  return '#ff6666';
};

const EMPTY = { name:'', email:'', phone:'', dob:'', gender:'Male', plan_type:'Basic', bmi:'', weight_kg:'', height_cm:'' };

export default function Members() {
  const { showToast } = useToast();
  const [data, setData]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [planFilter, setPlan] = useState('All');
  const [statusFilter, setStatus] = useState('All');
  const [sortKey, setSortKey] = useState('member_id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage]     = useState(1);
  const [modal, setModal]   = useState(false);
  const [editItem, setEdit]  = useState(null);
  const [form, setForm]      = useState(EMPTY);

  useEffect(() => { setTimeout(() => { setData(MEMBERS); setLoading(false); }, 700); }, []);

  const filtered = useMemo(() => {
    let d = [...data];
    if (search)               d = d.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || String(m.member_id).includes(search) || m.email.toLowerCase().includes(search.toLowerCase()));
    if (planFilter !== 'All') d = d.filter(m => m.plan_type === planFilter);
    if (statusFilter !== 'All') d = d.filter(m => m.status === statusFilter);
    d.sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey];
      return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });
    return d;
  }, [data, search, planFilter, statusFilter, sortKey, sortDir]);

  const pages     = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sort = (key) => { setSortKey(key); setSortDir(d => key === sortKey ? (d === 'asc' ? 'desc' : 'asc') : 'asc'); };
  const SortIcon = ({ k }) => sortKey === k ? (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />) : null;

  const openAdd  = () => { setForm(EMPTY); setEdit(null); setModal(true); };
  const openEdit = (m) => { setForm({ ...m }); setEdit(m.member_id); setModal(true); };

  const handleDelete = (id) => {
    setData(d => d.filter(m => m.member_id !== id));
    showToast('Member deactivated', 'success');
  };

  const handleSave = () => {
    if (!form.name || !form.email) { showToast('Name and email required', 'error'); return; }
    if (editItem) {
      setData(d => d.map(m => m.member_id === editItem ? { ...m, ...form } : m));
      showToast('Member updated', 'success');
    } else {
      const newId = Math.max(...data.map(m => m.member_id)) + 1;
      setData(d => [...d, { ...form, member_id: newId, status: 'Active', join_date: new Date().toISOString().split('T')[0] }]);
      showToast('Member added', 'success');
    }
    setModal(false);
  };

  return (
    <Layout title="MEMBERS" subtitle="Manage gym member registry">
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input className="input-field" placeholder="Search name, email, ID..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ paddingLeft: 34 }} />
        </div>
        {PLANS.map(p => (
          <button key={p} onClick={() => { setPlan(p); setPage(1); }}
            style={{ padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
              background: planFilter === p ? 'var(--lime)' : 'var(--bg-600)', color: planFilter === p ? '#000' : 'var(--muted)' }}>
            {p}
          </button>
        ))}
        <select className="input-field" value={statusFilter} onChange={e => { setStatus(e.target.value); setPage(1); }} style={{ width: 130 }}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="btn-lime" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={15} /> ADD MEMBER
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              {[['member_id','ID'], ['name','Name'], ['plan_type','Plan'], ['bmi','BMI'], ['status','Status'], ['join_date','Joined']].map(([k, label]) => (
                <th key={k} onClick={() => sort(k)} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{label} <SortIcon k={k} /></span>
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array(6).fill(0).map((_, i) => (
                <tr key={i}>
                  {Array(7).fill(0).map((_, j) => (
                    <td key={j}><div className="skeleton" style={{ height: 18, width: '80%' }} /></td>
                  ))}
                </tr>
              ))
            ) : paginated.map(m => (
              <tr key={m.member_id}>
                <td style={{ color: 'var(--muted)', fontSize: 12 }}>#{m.member_id}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{m.email}</div>
                </td>
                <td><span className="badge badge-lime">{m.plan_type}</span></td>
                <td style={{ color: bmiColor(m.bmi), fontWeight: 700 }}>{m.bmi ?? '—'}</td>
                <td>{statusBadge(m.status)}</td>
                <td style={{ color: 'var(--muted)', fontSize: 13 }}>{m.join_date}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEdit(m)} style={{ background: 'var(--bg-600)', border: 'none', borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: '#4db8ff' }}><Edit2 size={13} /></button>
                    <button onClick={() => handleDelete(m.member_id)} style={{ background: 'var(--bg-600)', border: 'none', borderRadius: 6, padding: '5px 8px', cursor: 'pointer', color: '#ff6666' }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--steel)' }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Showing {paginated.length} of {filtered.length} members</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                style={{ width: 30, height: 30, borderRadius: 6, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                  background: page === p ? 'var(--lime)' : 'var(--bg-600)', color: page === p ? '#000' : 'var(--muted)' }}>
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 22, fontWeight: 700, margin: 0 }}>{editItem ? 'EDIT MEMBER' : 'ADD MEMBER'}</h3>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[['name','Full Name','text'], ['email','Email','email'], ['phone','Phone','text'], ['dob','Date of Birth','date']].map(([k, lbl, t]) => (
                <div key={k}>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>{lbl}</label>
                  <input className="input-field" type={t} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />
                </div>
              ))}
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>Gender</label>
                <select className="input-field" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                  {['Male','Female','Other'].map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>Plan</label>
                <select className="input-field" value={form.plan_type} onChange={e => setForm({ ...form, plan_type: e.target.value })}>
                  {['Basic','Standard','Premium','Elite'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              {[['bmi','BMI'], ['weight_kg','Weight (kg)'], ['height_cm','Height (cm)']].map(([k, lbl]) => (
                <div key={k}>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>{lbl}</label>
                  <input className="input-field" type="number" step="0.1" value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn-lime" onClick={handleSave} style={{ flex: 1, padding: '11px 0', fontSize: 15 }}>
                {editItem ? 'SAVE CHANGES' : 'ADD MEMBER'}
              </button>
              <button className="btn-ghost" onClick={() => setModal(false)} style={{ flex: 1 }}>CANCEL</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
