import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

const COLORS = ['#7c5cfc','#fc5c7d','#2ecc71','#f39c12','#3498db','#e67e22','#9b59b6','#1abc9c'];

export default function Dashboard({ transactions, balance, totalIncome, totalExpense, setActiveTab }) {
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({ name, value }));

  const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 28, fontSize: 14 }}>Your financial overview at a glance</p>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Balance', value: fmt(balance), color: balance >= 0 ? 'var(--green)' : 'var(--red)', icon: '💰' },
          { label: 'Total Income', value: fmt(totalIncome), color: 'var(--green)', icon: '📈' },
          { label: 'Total Expenses', value: fmt(totalExpense), color: 'var(--red)', icon: '📉' },
          { label: 'Savings Rate', value: savingsRate + '%', color: 'var(--accent)', icon: '🎯' },
        ].map(card => (
          <div key={card.label} style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 16, padding: '24px 20px',
            borderTop: `3px solid ${card.color}`
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{card.icon}</div>
            <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{card.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: card.color, fontFamily: 'var(--font-mono)' }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Pie Chart */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={85} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', marginTop: 12 }}>
            {pieData.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
                <span style={{ color: 'var(--muted)' }}>{d.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontWeight: 700 }}>Recent Transactions</h3>
            <button onClick={() => setActiveTab('Transactions')} style={{ fontSize: 12, color: 'var(--accent)', background: 'transparent', padding: '4px 8px' }}>View All →</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recent.map(tx => (
              <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--surface)', borderRadius: 10 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{tx.description}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>{tx.category} · {tx.date}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, fontFamily: 'var(--font-mono)', color: tx.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                  {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Bars */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, marginTop: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Spending by Category</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]).map(([cat, amt], i) => {
            const pct = Math.round((amt / totalExpense) * 100);
            return (
              <div key={cat}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{cat}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>{fmt(amt)} ({pct}%)</span>
                </div>
                <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: pct + '%', background: COLORS[i % COLORS.length], borderRadius: 4, transition: 'width 0.5s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
