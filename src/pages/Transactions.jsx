import React, { useState, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { formatRupiah, formatDateShort } from '../lib/format'
import TransactionModal from '../components/TransactionModal.jsx'
import './Transactions.css'

export default function Transactions({ categories, transactions, refresh, loading }) {
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('')
  const [deleting, setDeleting] = useState(null)

  const filtered = useMemo(() => {
    return transactions.filter(tx => {
      if (filter !== 'all' && tx.type !== filter) return false
      if (catFilter && tx.category_id !== catFilter) return false
      return true
    })
  }, [transactions, filter, catFilter])

  const grouped = useMemo(() => {
    const g = {}
    filtered.forEach(tx => {
      if (!g[tx.date]) g[tx.date] = []
      g[tx.date].push(tx)
    })
    return Object.entries(g).sort((a, b) => b[0].localeCompare(a[0]))
  }, [filtered])

  const handleDelete = async (id) => {
    setDeleting(id)
    await supabase.from('transactions').delete().eq('id', id)
    setDeleting(null)
    refresh()
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Transaksi</h1>
        <p className="page-sub">Riwayat semua pemasukan & pengeluaran</p>

        <div className="chip-row" style={{marginTop:14}}>
          {[['all','Semua'],['expense','Pengeluaran'],['income','Pemasukan']].map(([v,l]) => (
            <button key={v} className={`chip ${filter===v?'active':''}`} onClick={() => setFilter(v)}>{l}</button>
          ))}
          <div style={{width:1,height:24,background:'var(--border)',flexShrink:0}} />
          <button className={`chip ${catFilter===''?'active':''}`} onClick={() => setCatFilter('')}>Semua Kategori</button>
          {categories.map(c => (
            <button key={c.id} className={`chip ${catFilter===c.id?'active':''}`} onClick={() => setCatFilter(c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{padding:'12px 16px'}}>
        {loading ? (
          <SkeletonList />
        ) : grouped.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <p className="empty-state-title">Tidak ada transaksi</p>
            <p className="empty-state-sub">Coba ubah filter atau tambah transaksi baru</p>
          </div>
        ) : (
          grouped.map(([date, txs]) => (
            <div key={date} className="tx-group">
              <p className="tx-date-header">{formatDateShort(date)}</p>
              <div className="card" style={{padding:0,overflow:'hidden'}}>
                {txs.map((tx, i) => (
                  <TxRow
                    key={tx.id}
                    tx={tx}
                    last={i === txs.length - 1}
                    onDelete={() => handleDelete(tx.id)}
                    deleting={deleting === tx.id}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <button className="tx-add-btn" onClick={() => setShowModal(true)}>+ Tambah Transaksi</button>

      {showModal && (
        <TransactionModal
          categories={categories}
          onClose={() => setShowModal(false)}
          onSave={refresh}
        />
      )}
    </div>
  )
}

function TxRow({ tx, last, onDelete, deleting }) {
  const [expanded, setExpanded] = useState(false)
  const isIncome = tx.type === 'income'

  return (
    <div>
      <div
        className="tx-row"
        style={{ borderBottom: expanded || last ? 'none' : '1px solid var(--border)' }}
        onClick={() => setExpanded(e => !e)}
      >
        <div className="tx-icon" style={{ background: isIncome ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.1)' }}>
          {tx.categories?.icon || (isIncome ? '💰' : '💸')}
        </div>
        <div className="tx-info">
          <p className="tx-desc">{tx.description}</p>
          <p className="tx-meta">{tx.categories?.name || 'Umum'}</p>
        </div>
        <div style={{textAlign:'right'}}>
          <p style={{ fontWeight: 700, fontSize: 14, color: isIncome ? 'var(--green)' : 'var(--red)' }}>
            {isIncome ? '+' : '-'}{formatRupiah(tx.amount)}
          </p>
          <p style={{fontSize:11,color:'var(--text3)',marginTop:2}}>{expanded ? '▲' : '▼'}</p>
        </div>
      </div>
      {expanded && (
        <div className="tx-expanded" style={{borderBottom: last ? 'none' : '1px solid var(--border)'}}>
          {tx.note && <p className="tx-note">📝 {tx.note}</p>}
          <button
            className="btn btn-danger"
            style={{ width:'100%', marginTop: 8, padding:'8px' }}
            onClick={onDelete}
            disabled={deleting}
          >
            {deleting ? '⏳ Menghapus...' : '🗑 Hapus Transaksi'}
          </button>
        </div>
      )}
    </div>
  )
}

function SkeletonList() {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:8}}>
      {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{height:64}} />)}
    </div>
  )
}
