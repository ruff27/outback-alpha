import React from 'react';
import api from '../api/client';
import GainsChart from '../components/GainsChart.jsx';
import DisposalsTable from '../components/DisposalsTable.jsx';
import { fAUD } from '../api/format';

export default function Taxes() {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  // filters
  const [symbol, setSymbol] = React.useState('');
  const [from, setFrom] = React.useState('');
  const [to, setTo] = React.useState('');

  async function run() {
    setLoading(true);
    const params = {};
    if (symbol.trim()) params.symbol = symbol.trim().toLowerCase();
    if (from) params.from = from;
    if (to) params.to = to;

    const { data } = await api.get('/api/tax/cgt', { params });
    setData(data);
    setLoading(false);
  }

  const totals = data?.totals || { proceeds: 0, cost: 0, rawGain: 0, discountedGain: 0 };

  return (
    <div className="grid grid-1">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Capital Gains (Estimate)</h3>
        <p className="muted">FIFO with fees. 50% discount on gains for disposals held &gt; 12 months (AU). Verify with your records.</p>

        <div className="toolbar">
          <input className="input" placeholder="Filter by symbol (e.g. bitcoin or AAPL)"
            value={symbol} onChange={e => setSymbol(e.target.value)} />
          <input className="input" type="date" value={from} onChange={e => setFrom(e.target.value)} />
          <input className="input" type="date" value={to} onChange={e => setTo(e.target.value)} />
          <button className="btn" onClick={run} disabled={loading}>
            {loading ? 'Calculating…' : 'Run Estimate'}
          </button>

          {/* Export CSV button */}
          <a href={`${import.meta.env.VITE_API_BASE}/api/tax/cgt.csv`}
            className="btn" style={{ marginLeft: 8 }}>
            Export CSV
          </a>
        </div>

        {/* KPIs */}
        <div className="grid grid-3">
          <div className="kpi">
            <div className="sub">Proceeds</div>
            <h2>{fAUD(totals.proceeds)}</h2>
          </div>
          <div className="kpi">
            <div className="sub">Cost Basis</div>
            <h2>{fAUD(totals.cost)}</h2>
          </div>
          <div className="kpi">
            <div className="sub">Discounted Gain</div>
            <h2 className={totals.discountedGain >= 0 ? 'tag-green' : 'tag-red'}>
              {fAUD(totals.discountedGain)}
            </h2>
          </div>
        </div>
      </div>

      {data && (
        <>
          <GainsChart disposals={data.disposals} />
          <DisposalsTable rows={data.disposals} />
        </>
      )}
    </div>
  );
}
