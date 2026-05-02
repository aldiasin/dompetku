import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from './lib/supabase'
import Dashboard from './pages/Dashboard.jsx'
import Transactions from './pages/Transactions.jsx'
import Budget from './pages/Budget.jsx'
import Categories from './pages/Categories.jsx'
import BottomNav from './components/BottomNav.jsx'
import SetupBanner from './components/SetupBanner.jsx'
import './App.css'

const isConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  return url && url !== 'https://placeholder.supabase.co' && key && key !== 'placeholder'
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [configured] = useState(isConfigured)

  const fetchAll = useCallback(async () => {
    if (!configured) {
      setLoading(false)
      return
    }
    try {
      const [catRes, txRes] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase.from('transactions').select('*, categories(name, icon, color)').order('date', { ascending: false }).limit(200)
      ])
      if (catRes.data) setCategories(catRes.data)
      if (txRes.data) setTransactions(txRes.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [configured])

  useEffect(() => { fetchAll() }, [fetchAll])

  const pages = { dashboard: Dashboard, transactions: Transactions, budget: Budget, categories: Categories }
  const PageComponent = pages[page] || Dashboard

  return (
    <div className="app">
      {!configured && <SetupBanner />}
      <PageComponent
        categories={categories}
        transactions={transactions}
        refresh={fetchAll}
        loading={loading}
        configured={configured}
        setPage={setPage}
      />
      <BottomNav page={page} setPage={setPage} />
    </div>
  )
}
