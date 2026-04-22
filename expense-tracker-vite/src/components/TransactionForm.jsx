import React, { useState, useEffect } from 'react';

const INCOME_CATS = ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other Income'];
const EXPENSE_CATS = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Healthcare', 'Education', 'Utilities', 'Travel', 'Other'];

export default function TransactionForm({ onAdd, editTx, onCancel }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');

  useEffect(() => {
    if (editTx) {
      setType(editTx.type);
      setAmount(editTx.amount);
      setCategory(editTx.category);
      setDescription(editTx.description);
      setDate(editTx.date);
    }
  }, [editTx]);

  const cats = type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !category || !description || !date) { setError('All fields are required.'); return; }
    if (isNaN(amount) || Number(amount) <= 0) { setError('Enter a valid positive amount.'); return; }
    setError('');
    onAdd({ type, amount: Number(amount), category, description, date });
    if (!editTx) { setAmount(''); setCategory(''); setDescription(''); }
  };

  const inputStyle = { marginBottom: 16, display: 'block' };

  return (
    <div style={{ maxWidth: 540, margin: '0 auto' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
        {editTx ? 'Edit Transaction' : 'Add Transaction'}
      </h1>
      <p style={{ color: 'var(--muted)', marginBottom: 28, fontSize: 14 }}>Record your income or expense</p>

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }}>
        {/* Type Toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 }}>
          {['income', 'expense'].map(t => (
            <button key={t} onClick={() => { setType(t); setCategory(''); }} style={{
              padding: '12px', fontSize: 14, fontWeight: 700,
              background: type === t ? (t === 'income' ? 'var(--green)' : 'var(--red)') : 'var(--surface)',
              color: type === t ? '#fff' : 'var(--muted)',
              border: `2px solid ${type === t ? (t === 'income' ? 'var(--green)' : 'var(--red)') : 'var(--border)'}`,
              textTransform: 'capitalize', letterSpacing: 0.5
            }}>
              {t === 'income' ? '↑ Income' : '↓ Expense'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={inputStyle}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Amount (₹)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" min="0" step="0.01" />
          </div>

          <div style={inputStyle}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Select category...</option>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div style={inputStyle}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="What was this for?" />
          </div>

          <div style={inputStyle}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>

          {error && <div style={{ color: 'var(--red)', fontSize: 13, marginBottom: 16, padding: '10px 14px', background: '#e74c3c18', borderRadius: 8 }}>{error}</div>}

          <div style={{ display: 'grid', gridTemplateColumns: editTx ? '1fr 1fr' : '1fr', gap: 10, marginTop: 8 }}>
            {editTx && (
              <button type="button" onClick={onCancel} style={{ padding: '13px', fontSize: 14, background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}>
                Cancel
              </button>
            )}
            <button type="submit" style={{
              padding: '13px', fontSize: 14, fontWeight: 700,
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              color: '#fff'
            }}>
              {editTx ? 'Update Transaction' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
