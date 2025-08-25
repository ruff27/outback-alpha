import React from 'react';
import api from '../api/client';
import SymbolSearchInput from './SymbolSearchInput.jsx';


export default function AddTxModal({ open, onClose, onSaved }) {
  const [form, setForm] = React.useState({
    assetType: 'crypto', symbol: '', quantity: 0.1, price: 80000, fee: 0, side: 'BUY',
    timestamp: new Date().toISOString().slice(0, 16)
  });
  const [selected, setSelected] = React.useState(null); // ← track validated symbol
  function change(e) {
    const { name, value } = e.target;
    setForm(f => ({
      ...f, [name]:
        name === 'quantity' || name === 'price' || name === 'fee' ? Number(value) : value
    }));
  }

  async function save() {
    const body = {
      assetType: form.assetType,
      symbol: form.symbol.trim().toLowerCase(),
      quantity: Number(form.quantity),
      price: Number(form.price),
      fee: Number(form.fee || 0),
      side: form.side,
      timestamp: new Date(form.timestamp)
    };
    await api.post('/api/tx', body);
    onSaved?.();
    onClose?.();
  }

  if (!open) return null;

  return (
    <div className="modal">
      <div className="modal-card">
        <h3 style={{ marginTop: 0 }}>Add Transaction</h3>

        <div className="row">
          <select className="input" name="assetType" value={form.assetType} onChange={change}>
            <option value="crypto">Crypto</option>
            <option value="stock">Stock</option>
          </select>
        </div>

        <div className="row">
          <SymbolSearchInput
            assetType={form.assetType}
            value={form.symbol}
            onSelect={(s) => { setSelected(s); setForm(f => ({ ...f, symbol: s.id })); }}
          />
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

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
          <button className="btn" style={{ background: '#475569' }} onClick={onClose}>Cancel</button>
          <button className="btn" onClick={save} disabled={!selected}>Save</button>
        </div>
      </div>
    </div>
  );
}
