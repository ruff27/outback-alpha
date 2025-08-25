import React from 'react';


export default function PortfolioTable({ rows }) {
    return (
        <div className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0 }}>Holdings</h3>
            </div>
            <table className="table">
                <thead>
                    <tr>
                        <th>Asset</th><th>Qty</th><th>Price</th><th>Value</th><th>24h%</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r, i) => (
                        <tr key={i}>
                            <td>{r.symbol}</td>
                            <td>{r.quantity}</td>
                            <td>{r.price?.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</td>
                            <td>{(r.quantity * (r.price || 0)).toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</td>
                            <td style={{ color: r.change24h > 0 ? '#22c55e' : '#ef4444' }}>{r.change24h?.toFixed(2)}%</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}