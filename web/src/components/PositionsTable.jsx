import React from 'react';
import { fAUD } from '../api/format';

export default function PositionsTable({ rows = [] }) {
  return (
    <div className="card" style={{overflowX:'auto'}}>
      <h3 style={{marginTop:0}}>Positions</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Asset</th><th>Qty</th><th>Price</th><th>Cost</th><th>Value</th><th>P/L</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p, i) => (
            <tr key={i}>
              <td data-label="Asset">{p.symbol}</td>
              <td data-label="Qty">{p.qty}</td>
              <td data-label="Price">{fAUD(p.price)}</td>
              <td data-label="Cost">{fAUD(p.cost)}</td>
              <td data-label="Value">{fAUD(p.value)}</td>
              <td data-label="P/L" style={{color: p.pl>=0?'#22c55e':'#ef4444'}}>{fAUD(p.pl)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
