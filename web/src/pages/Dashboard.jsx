// web/src/pages/Dashboard.jsx
import React from 'react';
import api from '../api/client';
import PositionsTable from '../components/PositionsTable.jsx';
import AssetAllocationPie from '../components/AssetAllocationPie.jsx';
import RangeToggle from '../components/RangeToggle.jsx';
import AddTxModal from '../components/AddTxModal.jsx';
import MarketBoard from '../components/MarketBoard.jsx';

export default function Dashboard() {
  const [positions, setPositions] = React.useState([]);
  const [range, setRange] = React.useState('7D');
  const [addOpen, setAddOpen] = React.useState(false);

  const refreshPositions = async () => {
    const { data } = await api.get('/api/portfolio/positions');
    setPositions(data || []);
  };

  React.useEffect(() => { refreshPositions(); }, []);

  const totals = positions.reduce(
    (a, p) => ({ value: a.value + (p.value || 0), pl: a.pl + (p.pl || 0) }),
    { value: 0, pl: 0 }
  );

  return (
    <div className="grid grid-2">
      {/* Overview + KPIs */}
      <div className="card">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, flexWrap:'wrap'}}>
          <div>
            <h2 style={{margin:0}}>Portfolio Overview</h2>
            <p className="muted" style={{marginTop:4}}>Live positions, cost basis, and unrealized P/L</p>
          </div>
          <button className="btn" onClick={() => setAddOpen(true)}>Add Tx</button>
        </div>

        <div className="grid grid-3" style={{marginTop:12}}>
          <div className="kpi">
            <div className="sub">Total Value</div>
            <h2>
              {totals.value.toLocaleString(undefined, { style: 'currency', currency: 'AUD' })}
            </h2>
          </div>
          <div className="kpi">
            <div className="sub">Unrealized P/L</div>
            <h2 style={{ color: totals.pl >= 0 ? '#22c55e' : '#ef4444' }}>
              {totals.pl.toLocaleString(undefined, { style: 'currency', currency: 'AUD' })}
            </h2>
          </div>
          <div className="kpi">
            <div className="sub">Assets</div>
            <h2>{positions.length}</h2>
          </div>
        </div>

        {/* If you add a price chart component, keep this range toggle hooked up */}
        <RangeToggle value={range} onChange={setRange} />
      </div>

      <MarketBoard />

      {/* Allocation pie */}
      <AssetAllocationPie positions={positions} />

      {/* Positions table spans full width */}
      <div className="grid grid-1" style={{ gridColumn: '1 / -1' }}>
        <PositionsTable rows={positions} />
      </div>

      {/* Add Transaction modal */}
      <AddTxModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={refreshPositions}
      />
    </div>
  );
}
