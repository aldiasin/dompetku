import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { today } from '../lib/format'

export default function TransactionModal({ categories, onClose, onSave }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!amount || Number(amount) <= 0) { setError('Jumlah harus lebih dari 0'); return }
    if (!description.trim()) { setError('Deskripsi wajib diisi'); return }
    setSaving(true)
    setError('')
    const { error: err } = await supabase.from('transactions').insert({
      type,
      amount: Number(amount),
      description: description.trim(),
      category_id: categoryId || null,
      date,
      note: note.trim() || null,
    })
    setSaving(false)
    if (err) { setError(err.message); return }
    onSave()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-handle" />
        <h2 className="modal-title">Tambah Transaksi</h2>

        <div className="form-group">
          <div className="toggle-group">
            <button className={`toggle-btn ${type === 'expense' ? 'active-expense' : ''}`} onClick={() => setType('expense')}>
              ↑ Pengeluaran
            </button>
            <button className={`toggle-btn ${type === 'income' ? 'active-income' : ''}`} onClick={() => setType('income')}>
              ↓ Pemasukan
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">JUMLAH (Rp)</label>
          <input
            type="number"
            placeholder="0"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="0"
            inputMode="numeric"
            style={{ fontSize: 20, fontWeight: 700 }}
          />
        </div>

        <div className="form-group">
          <label className="form-label">DESKRIPSI</label>
          <input
            type="text"
            placeholder="Contoh: Belanja sayur"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">KATEGORI</label>
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
              <option value="">Tanpa kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">TANGGAL</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">CATATAN (opsional)</label>
          <input
            type="text"
            placeholder="Catatan tambahan..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </div>

        {error && (
          <p style={{ color: 'var(--red)', fontSize: 13, marginBottom: 12 }}>⚠ {error}</p>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Batal</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 2 }}>
            {saving ? 'Menyimpan...' : '+ Simpan Transaksi'}
          </button>
        </div>
      </div>
    </div>
  )
}
