import React, { useState } from 'react';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

export default function MonthlyReport({ transactions }) {
  const months = [...new Set(transactions.map(t => t.date.slice(0, 7)))].sort().reverse();
  const [selected, setSelected] = useState(months[0] || '');

  const monthTxs = transactions.filter(t => t.date.startsWith(selected));
  const income = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : 0;

  const catBreakdown = {};
  monthTxs.filter(t => t.type === 'expense').forEach(t => {
    catBreakdown[t.category] = (catBreakdown[t.category] || 0) + t.amount;
  });
  const topCat = Object.entries(catBreakdown).sort((a, b) => b[1] - a[1]);

  const monthLabel = selected ? new Date(selected + '-01').toLocaleString('default', { month: 'long', year: 'numeric' }) : '';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Monthly Report</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Detailed breakdown for any month</p>
        </div>
        <select value={selected} onChange={e => setSelected(e.target.value)} style={{ width: 'auto', fontWeight: 700, fontSize: 15 }}>
          {months.map(m => (
            <option key={m} value={m}>
              {new Date(m + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })}
            </option>
          ))}
        </select>
      </div>

      {!selected ? (
        <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 60 }}>No data available.</div>
      ) : (
        <>
          {/* Report Header Card */}
          <div style={{ background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%)', borderRadius: 16, padding: 28, marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.8, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Report for</div>
            <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 20 }}>{monthLabel}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { label: 'Net Balance', value: fmt(balance), sub: balance >= 0 ? '▲ Positive' : '▼ Negative' },
                { label: 'Total Income', value: fmt(income), sub: monthTxs.filter(t => t.type === 'income').length + ' entries' },
                { label: 'Total Expenses', value: fmt(expense), sub: monthTxs.filter(t => t.type === 'expense').length + ' entries' },
                { label: 'Savings Rate', value: savingsRate + '%', sub: 'of income saved' },
              ].map(s => (
                <div key={s.label} style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '14px 18px' }}>
                  <div style={{ fontSize: 11, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', marginBottom: 2 }}>{s.value}</div>
                  <div style={{ fontSize: 11, opacity: 0.7 }}>{s.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
            {/* Category Breakdown */}
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Expense Categories</h3>
              {topCat.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>No expenses this month.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {topCat.map(([cat, amt], i) => {
                    const pct = expense > 0 ? Math.round((amt / expense) * 100) : 0;
                    const colors = ['#7c5cfc','#fc5c7d','#2ecc71','#f39c12','#3498db','#e67e22'];
                    return (
                      <div key={cat}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                          <span style={{ fontWeight: 600 }}>{cat}</span>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <span style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{fmt(amt)}</span>
                            <span style={{ fontSize: 11, background: colors[i % colors.length] + '22', color: colors[i % colors.length], padding: '2px 7px', borderRadius: 10, fontWeight: 700 }}>{pct}%</span>
                          </div>
                        </div>
                        <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: pct + '%', background: colors[i % colors.length], borderRadius: 4 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Insights */}
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Smart Insights</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  {
                    icon: savingsRate >= 20 ? '🎉' : savingsRate >= 0 ? '⚠️' : '🚨',
                    title: savingsRate >= 20 ? 'Great savings!' : savingsRate >= 0 ? 'Low savings' : 'Overspending!',
                    text: `You saved ${savingsRate}% of your income this month. ${savingsRate >= 20 ? 'Keep it up!' : 'Try to target at least 20%.'}`,
                    color: savingsRate >= 20 ? 'var(--green)' : savingsRate >= 0 ? 'var(--yellow)' : 'var(--red)'
                  },
                  topCat.length > 0 && {
                    icon: '💸',
                    title: `Top spend: ${topCat[0][0]}`,
                    text: `${topCat[0][0]} was your biggest expense at ${fmt(topCat[0][1])}, which is ${Math.round((topCat[0][1]/expense)*100)}% of total spending.`,
                    color: 'var(--accent)'
                  },
                  {
                    icon: '📊',
                    title: 'Transaction volume',
                    text: `You made ${monthTxs.length} transactions this month — ${monthTxs.filter(t => t.type === 'income').length} income, ${monthTxs.filter(t => t.type === 'expense').length} expense.`,
                    color: 'var(--accent2)'
                  },
                  income > 0 && expense/income > 0.8 && {
                    icon: '🔔',
                    title: 'High expense ratio',
                    text: `You spent ${Math.round((expense/income)*100)}% of your income. Consider cutting discretionary spending.`,
                    color: 'var(--yellow)'
                  }
                ].filter(Boolean).map((ins, i) => (
                  <div key={i} style={{ padding: '12px 14px', background: 'var(--surface)', borderRadius: 10, borderLeft: `3px solid ${ins.color}` }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{ins.icon} {ins.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>{ins.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Transaction Table */}
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
            <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
              All Transactions — {monthLabel}
            </div>
            {monthTxs.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No transactions this month.</div>
            ) : (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 130px 110px', padding: '10px 24px', background: 'var(--surface)', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
                  <span>Date</span><span>Description</span><span>Category</span><span style={{ textAlign: 'right' }}>Amount</span>
                </div>
                {monthTxs.sort((a, b) => new Date(b.date) - new Date(a.date)).map((tx, i) => (
                  <div key={tx.id} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 130px 110px', padding: '13px 24px', alignItems: 'center', borderTop: '1px solid var(--border)', fontSize: 13 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>{tx.date}</span>
                    <span style={{ fontWeight: 600 }}>{tx.description}</span>
                    <span style={{ color: 'var(--muted)' }}>{tx.category}</span>
                    <span style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: tx.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                      {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
