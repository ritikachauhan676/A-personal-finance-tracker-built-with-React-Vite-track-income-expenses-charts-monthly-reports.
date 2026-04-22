import React, { useState } from 'react';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

const COLORS = {
  Salary:'#7c5cfc', Freelance:'#fc5c7d', Investment:'#2ecc71', Business:'#f39c12',
  Food:'#e74c3c', Rent:'#3498db', Transport:'#1abc9c', Shopping:'#e67e22',
  Entertainment:'#9b59b6', Healthcare:'#27ae60', Education:'#2980b9',
  Utilities:'#7f8c8d', Travel:'#f1c40f', default:'#95a5a6'
};

export default function TransactionList({ transactions, onDelete, onEdit }) {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const categories = [...new Set(transactions.map(t => t.category))].sort();

  let filtered = transactions.filter(t => {
    const matchSearch = t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || t.type === filterType;
    const matchCat = filterCat === 'all' || t.category === filterCat;
    return matchSearch && matchType && matchCat;
  });

  filtered = filtered.sort((a, b) => {
    if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sortBy === 'amount-desc') return b.amount - a.amount;
    if (sortBy === 'amount-asc') return a.amount - b.amount;
    return 0;
  });

  const totalFiltered = filtered.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Transactions</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{filtered.length} transactions · Net: <span style={{ color: totalFiltered >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 700 }}>{totalFiltered >= 0 ? '+' : ''}{fmt(totalFiltered)}</span></p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 12, marginBottom: 20 }}>
        <input placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ width: 'auto' }}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ width: 'auto' }}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 'auto' }}>
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 140px 160px 120px 100px', padding: '14px 20px', background: 'var(--surface)', borderBottom: '1px solid var(--border)', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
          <span>Date</span><span>Description</span><span>Category</span><span>Type</span><span style={{ textAlign: 'right' }}>Amount</span><span style={{ textAlign: 'center' }}>Actions</span>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <div style={{ fontWeight: 600 }}>No transactions found</div>
          </div>
        ) : (
          filtered.map((tx, i) => (
            <div key={tx.id} style={{
              display: 'grid', gridTemplateColumns: '120px 1fr 140px 160px 120px 100px',
              padding: '14px 20px', alignItems: 'center',
              borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>{tx.date}</span>
              <span style={{ fontWeight: 600, fontSize: 14 }}>{tx.description}</span>
              <span>
                <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: (COLORS[tx.category] || COLORS.default) + '22', color: COLORS[tx.category] || COLORS.default }}>
                  {tx.category}
                </span>
              </span>
              <span>
                <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: tx.type === 'income' ? '#2ecc7122' : '#e74c3c22', color: tx.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                  {tx.type === 'income' ? '↑ Income' : '↓ Expense'}
                </span>
              </span>
              <span style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: tx.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
              </span>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <button onClick={() => onEdit(tx)} style={{ padding: '5px 10px', fontSize: 11, background: '#7c5cfc22', color: 'var(--accent)' }}>Edit</button>
                <button onClick={() => onDelete(tx.id)} style={{ padding: '5px 10px', fontSize: 11, background: '#e74c3c22', color: 'var(--red)' }}>Del</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
