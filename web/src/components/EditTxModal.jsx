import React from 'react';
import api from '../api/client';

export default function EditTxModal({ tx, onClose, onSaved }) {
  const [form, setForm] = React.useState(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!tx) return setForm(null);
    // normalize timestamp for datetime-local input
    const t = new Date(tx.timestamp);
    const iso = new Date(t.getTime() - t.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setForm({ ...tx, timestamp: iso, fee: tx.fee ?? 0 });
  }, [tx]);

  if (!tx || !form) return null;

  function change(e) {
    const { name, value } = e.target;
    const numeric = ['quantity', 'price', 'fee'].includes(name);
    setForm(f => ({ ...f, [name]: numeric ? Number(value) : value }));
  }

  async function save() {
    setSaving(true);
    try {
      const payload = {
        assetType: form.assetType,
        symbol: form.symbol.trim().toLowerCase(),
        quantity: Number(form.quantity),
        price: Number(form.price),
        fee: Number(form.fee || 0),
        side: form.side,
        timestamp: new Date(form.timestamp),
        notes: form.notes || '',
      };
      const { data } = await api.patch(`/api/tx/${tx._id}`, payload);
      onSaved?.(data);
      onClose?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal" onClick={(e)=>{ if(e.target===e.currentTarget) onClose?.(); }}>
      <div className="modal-card">
        <h3 style={{marginTop:0}}>Edit Transaction</h3>

        <div className="row">
          <select className="input" name="assetType" value={form.assetType} onChange={change}>
            <option value="crypto">Crypto</option>
            <option value="stock">Stock</option>
          </select>
          <input className="input" name="symbol" value={form.symbol} onChange={change} placeholder="bitcoin or AAPL" />
        </div>

        <div className="row">
          <input className="input" type="number" step="any" name="quantity" value={form.quantity} onChange={change} placeholder="Qty" />
          <input className="input" type="number" step="any" name="price" value={form.price} onChange={change} placeholder="Price (AUD)" />
          <input className="input" type="number" step="any" name="fee" value={form.fee} onChange={change} placeholder="Fee (AUD)" />
        </div>

        <div className="row">
          <select className="input" name="side" value={form.side} onChange={change}>
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>
          <input className="input" type="datetime-local" name="timestamp" value={form.timestamp} onChange={change} />
        </div>

        <div className="row">
          <input className="input" name="notes" value={form.notes || ''} onChange={change} placeholder="Notes (optional)" />
        </div>

        <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:12}}>
          <button className="btn" style={{background:'#475569'}} onClick={onClose}>Cancel</button>
          <button className="btn" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}
