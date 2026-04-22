import React, { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard.jsx'
import TransactionForm from './components/TransactionForm.jsx'
import TransactionList from './components/TransactionList.jsx'
import Charts from './components/Charts.jsx'
import MonthlyReport from './components/MonthlyReport.jsx'

const INITIAL_DATA = [
  { id: 1, type: 'income', amount: 50000, category: 'Salary', description: 'Monthly salary', date: '2025-04-01' },
  { id: 2, type: 'expense', amount: 12000, category: 'Rent', description: 'House rent', date: '2025-04-02' },
  { id: 3, type: 'expense', amount: 3500, category: 'Food', description: 'Groceries', date: '2025-04-05' },
  { id: 4, type: 'expense', amount: 1200, category: 'Transport', description: 'Monthly pass', date: '2025-04-06' },
  { id: 5, type: 'income', amount: 8000, category: 'Freelance', description: 'Web project', date: '2025-04-10' },
  { id: 6, type: 'expense', amount: 2500, category: 'Entertainment', description: 'OTT + Games', date: '2025-04-12' },
  { id: 7, type: 'expense', amount: 4500, category: 'Shopping', description: 'Clothes', date: '2025-04-15' },
  { id: 8, type: 'expense', amount: 800, category: 'Healthcare', description: 'Medicines', date: '2025-04-18' },
  { id: 9, type: 'income', amount: 5000, category: 'Investment', description: 'Dividend', date: '2025-04-20' },
  { id: 10, type: 'expense', amount: 2000, category: 'Utilities', description: 'Electricity + WiFi', date: '2025-04-22' },
  { id: 11, type: 'expense', amount: 1800, category: 'Food', description: 'Restaurants', date: '2025-04-24' },
  { id: 12, type: 'expense', amount: 3000, category: 'Education', description: 'Online course', date: '2025-04-26' },
]

const TABS = ['Dashboard', 'Add Transaction', 'Transactions', 'Charts', 'Monthly Report']

export default function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('et_transactions')
      return saved ? JSON.parse(saved) : INITIAL_DATA
    } catch { return INITIAL_DATA }
  })
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [editTx, setEditTx] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('et_transactions', JSON.stringify(transactions))
  }, [transactions])

  const addTransaction = (tx) => {
    if (editTx) {
      setTransactions(prev => prev.map(t => t.id === editTx.id ? { ...tx, id: editTx.id } : t))
      setEditTx(null)
    } else {
      setTransactions(prev => [...prev, { ...tx, id: Date.now() }])
    }
    setActiveTab('Transactions')
  }

  const deleteTransaction = (id) => setTransactions(prev => prev.filter(t => t.id !== id))

  const handleEdit = (tx) => { setEditTx(tx); setActiveTab('Add Transaction') }

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount']
    const rows = transactions.map(t => [t.date, t.type, t.category, t.description, t.amount])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = totalIncome - totalExpense

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header style={{
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        padding: '0 24px', position: 'sticky', top: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800
          }}>₹</div>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Expense<span style={{ color: 'var(--accent)' }}>Tracker</span>
          </span>
        </div>

        <nav style={{ display: 'flex', gap: 4 }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setEditTx(null) }} style={{
              padding: '8px 14px', fontSize: 13, fontWeight: 600,
              background: activeTab === tab ? 'var(--accent)' : 'transparent',
              color: activeTab === tab ? '#fff' : 'var(--muted)', borderRadius: 8,
            }}>{tab}</button>
          ))}
        </nav>

        <button onClick={exportCSV} style={{
          padding: '8px 18px', fontSize: 13, fontWeight: 700,
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          color: '#fff', borderRadius: 8
        }}>⬇ Export CSV</button>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {activeTab === 'Dashboard' && <Dashboard transactions={transactions} balance={balance} totalIncome={totalIncome} totalExpense={totalExpense} setActiveTab={setActiveTab} />}
        {activeTab === 'Add Transaction' && <TransactionForm onAdd={addTransaction} editTx={editTx} onCancel={() => { setEditTx(null); setActiveTab('Transactions') }} />}
        {activeTab === 'Transactions' && <TransactionList transactions={transactions} onDelete={deleteTransaction} onEdit={handleEdit} />}
        {activeTab === 'Charts' && <Charts transactions={transactions} />}
        {activeTab === 'Monthly Report' && <MonthlyReport transactions={transactions} />}
      </main>
    </div>
  )
}
