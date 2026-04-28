// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { DASHBOARD_STATS } from '../data/mockData';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Users, TrendingUp, UserCheck, AlertTriangle, CreditCard, UserX } from 'lucide-react';

const PIE_COLORS = ['#c8f000', '#4db8ff', '#ff6666'];

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
      <div style={{ background: accent || 'rgba(200,240,0,0.1)', borderRadius: 10, padding: 12, flexShrink: 0 }}>
        <Icon size={22} color={accent ? '#fff' : 'var(--lime)'} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{label}</div>
        <div style={{ fontFamily: 'Barlow Condensed', fontSize: 34, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return <div className="skeleton" style={{ height: 100, borderRadius: 12 }} />;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length)
    return (
      <div style={{ background: 'var(--bg-700)', border: '1px solid var(--steel)', borderRadius: 8, padding: '8px 14px', fontSize: 13 }}>
        <div style={{ color: 'var(--muted)', marginBottom: 4 }}>{label}</div>
        <div style={{ color: 'var(--lime)', fontWeight: 700 }}>₹{payload[0].value.toLocaleString()}</div>
      </div>
    );
  return null;
};

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => { setStats(DASHBOARD_STATS); setLoading(false); }, 900);
  }, []);

  return (
    <Layout title="DASHBOARD" subtitle="Live gym performance overview">
      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        {loading ? (
          Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard icon={Users}         label="Total Members"    value={stats.total_members}    sub="All time registrations" />
            <StatCard icon={UserCheck}      label="Active Members"   value={stats.active_members}   sub="Current active plans" />
            <StatCard icon={TrendingUp}     label="Checked In Today" value={stats.checked_in_today} sub="Live today attendance" />
            <StatCard icon={CreditCard}     label="Revenue (Month)"  value={`₹${stats.revenue_month.toLocaleString()}`} sub="Confirmed payments" />
            <StatCard icon={AlertTriangle}  label="Equipment Alerts" value={stats.equipment_alerts} sub="Need maintenance" accent="rgba(255,100,0,0.2)" />
            <StatCard icon={UserX}          label="Expired Members"  value={stats.expired_members}  sub="Plan expired" accent="rgba(255,0,0,0.15)" />
          </>
        )}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        {/* Revenue Bar Chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#fff' }}>
            MONTHLY REVENUE
          </h3>
          {loading ? <div className="skeleton" style={{ height: 220 }} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.monthlyRevenue} barSize={28}>
                <XAxis dataKey="month" tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="revenue" fill="#c8f000" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* BMI Pie Chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'Barlow Condensed', fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#fff' }}>
            BMI DISTRIBUTION
          </h3>
          {loading ? <div className="skeleton" style={{ height: 220 }} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.bmiDistribution} dataKey="count" nameKey="category" cx="50%" cy="45%" outerRadius={72} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {stats.bmiDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v} members`, '']} contentStyle={{ background: 'var(--bg-700)', border: '1px solid var(--steel)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Quick metrics row */}
      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 20 }}>
          {[
            { label: 'Attendance Rate', value: `${Math.round((stats.checked_in_today / stats.active_members) * 100)}%`, color: 'var(--lime)' },
            { label: 'Pending Payments', value: stats.pending_payments, color: '#ffd966' },
            { label: 'Active Rate', value: `${Math.round((stats.active_members / stats.total_members) * 100)}%`, color: '#4db8ff' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card" style={{ textAlign: 'center', padding: '18px 12px' }}>
              <div style={{ fontFamily: 'Barlow Condensed', fontSize: 42, fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
