import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts';

const COLORS = ['#7c5cfc','#fc5c7d','#2ecc71','#f39c12','#3498db','#e67e22','#9b59b6','#1abc9c','#e74c3c','#27ae60'];
const fmt = (n) => '₹' + n.toLocaleString('en-IN');

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px' }}>
      {label && <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 6 }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: 14 }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function Charts({ transactions }) {
  const [activeChart, setActiveChart] = useState('bar');

  // Monthly data
  const monthlyMap = {};
  transactions.forEach(t => {
    const month = t.date.slice(0, 7);
    if (!monthlyMap[month]) monthlyMap[month] = { month, income: 0, expense: 0 };
    if (t.type === 'income') monthlyMap[month].income += t.amount;
    else monthlyMap[month].expense += t.amount;
  });
  const monthlyData = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month)).map(d => ({
    ...d, month: new Date(d.month + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }),
    balance: d.income - d.expense
  }));

  // Category pie
  const catMap = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const pieData = Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  const charts = [
    { id: 'bar', label: 'Income vs Expense' },
    { id: 'area', label: 'Balance Trend' },
    { id: 'pie', label: 'Category Split' },
    { id: 'line', label: 'Monthly Flow' },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Charts & Analytics</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 14 }}>Visualize your financial data</p>

      {/* Chart Selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {charts.map(c => (
          <button key={c.id} onClick={() => setActiveChart(c.id)} style={{
            padding: '9px 18px', fontSize: 13, fontWeight: 600,
            background: activeChart === c.id ? 'var(--accent)' : 'var(--card)',
            color: activeChart === c.id ? '#fff' : 'var(--muted)',
            border: `1px solid ${activeChart === c.id ? 'var(--accent)' : 'var(--border)'}`,
          }}>{c.label}</button>
        ))}
      </div>

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 28 }}>
        {/* Bar Chart */}
        {activeChart === 'bar' && (
          <>
            <h3 style={{ fontWeight: 700, marginBottom: 24 }}>Income vs Expense by Month</h3>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                <XAxis dataKey="month" tick={{ fill: '#7a7a9a', fontSize: 12 }} />
                <YAxis tickFormatter={v => '₹' + (v >= 1000 ? (v/1000).toFixed(0) + 'k' : v)} tick={{ fill: '#7a7a9a', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#7a7a9a', fontSize: 13 }} />
                <Bar dataKey="income" name="Income" fill="#2ecc71" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#e74c3c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {/* Area Chart */}
        {activeChart === 'area' && (
          <>
            <h3 style={{ fontWeight: 700, marginBottom: 24 }}>Monthly Balance Trend</h3>
            <ResponsiveContainer width="100%" height={380}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c5cfc" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#7c5cfc" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                <XAxis dataKey="month" tick={{ fill: '#7a7a9a', fontSize: 12 }} />
                <YAxis tickFormatter={v => '₹' + (v >= 1000 ? (v/1000).toFixed(0) + 'k' : v)} tick={{ fill: '#7a7a9a', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="balance" name="Balance" stroke="#7c5cfc" strokeWidth={3} fill="url(#balGrad)" dot={{ fill: '#7c5cfc', strokeWidth: 2, r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </>
        )}

        {/* Pie Chart */}
        {activeChart === 'pie' && (
          <>
            <h3 style={{ fontWeight: 700, marginBottom: 24 }}>Expense by Category</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height={340}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={130} innerRadius={60} dataKey="value" paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: '#7a7a9a' }}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pieData.map((d, i) => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--surface)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS[i % COLORS.length] }} />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{d.name}</span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>{fmt(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Line Chart */}
        {activeChart === 'line' && (
          <>
            <h3 style={{ fontWeight: 700, marginBottom: 24 }}>Monthly Income & Expense Trend</h3>
            <ResponsiveContainer width="100%" height={380}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
                <XAxis dataKey="month" tick={{ fill: '#7a7a9a', fontSize: 12 }} />
                <YAxis tickFormatter={v => '₹' + (v >= 1000 ? (v/1000).toFixed(0) + 'k' : v)} tick={{ fill: '#7a7a9a', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#7a7a9a', fontSize: 13 }} />
                <Line type="monotone" dataKey="income" name="Income" stroke="#2ecc71" strokeWidth={3} dot={{ fill: '#2ecc71', r: 5 }} />
                <Line type="monotone" dataKey="expense" name="Expense" stroke="#e74c3c" strokeWidth={3} dot={{ fill: '#e74c3c', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </div>
    </div>
  );
}
