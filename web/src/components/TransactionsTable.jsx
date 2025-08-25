import React from 'react';
import api from '../api/client';
import { fAUD, fDate } from '../api/format';
import EditTxModal from './EditTxModal.jsx';

export default function TransactionsTable() {
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [editTx, setEditTx] = React.useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/tx');
      setRows(data || []);
    } catch (e) {
      setError(e?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!confirm('Delete this transaction?')) return;
    await api.delete(`/api/tx/${id}`);
    setRows(rows.filter(r => r._id !== id));
  }

  function onEdited(updated) {
    setRows(rows.map(r => (r._id === updated._id ? updated : r)));
  }

  if (loading) return <div className="card">Loading transactions…</div>;
  if (error)   return <div className="card" style={{color:'#ef4444'}}>{error}</div>;

  return (
    <>
      <div className="card" style={{overflowX:'auto'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:8, marginBottom:8, flexWrap:'wrap'}}>
          <h3 style={{margin:0}}>Transactions</h3>
          <a className="btn" href={`${import.meta.env.VITE_API_BASE}/api/tx/export.csv`}>Export CSV</a>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Type</th>
              <th>Side</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Fee</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r._id}>
                <td data-label="Asset">{r.symbol}</td>
                <td data-label="Type"><span className="badge-pill">{r.assetType}</span></td>
                <td data-label="Side"><span className="badge-pill">{r.side}</span></td>
                <td data-label="Qty">{r.quantity}</td>
                <td data-label="Price">{fAUD(r.price)}</td>
                <td data-label="Fee">{fAUD(r.fee || 0)}</td>
                <td data-label="Date">{fDate(r.timestamp)}</td>
                <td data-label="">
                  <button className="btn" onClick={() => setEditTx(r)}>Edit</button>
                  <button className="btn" style={{marginLeft:6, background:'#dc2626'}} onClick={() => remove(r._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      <EditTxModal
        tx={editTx}
        onClose={() => setEditTx(null)}
        onSaved={onEdited}
      />
    </>
  );
}
