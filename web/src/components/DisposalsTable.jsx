import React from 'react';
import { fAUD, fDate } from '../api/format';

export default function DisposalsTable({ rows = [] }) {
  const [sort, setSort] = React.useState({ key: 'date', dir: 'desc' });
  const sorted = React.useMemo(() => {
    const arr = [...rows];
    arr.sort((a,b)=>{
      const k = sort.key;
      const va = a[k]; const vb = b[k];
      if (va < vb) return sort.dir === 'asc' ? -1 : 1;
      if (va > vb) return sort.dir === 'asc' ? 1 : -1;
      return 0;
    });
    return arr;
  }, [rows, sort]);

  function header(key, label) {
    const active = sort.key === key;
    return (
      <th onClick={()=>setSort({ key, dir: active && sort.dir==='asc' ? 'desc':'asc' })}
          style={{ cursor:'pointer' }}>
        {label} {active ? (sort.dir==='asc'?'▲':'▼') : ''}
      </th>
    );
  }

  return (
    <div className="card" style={{padding:0, overflowX:'auto'}}>
      <table className="table">
        <thead>
          <tr>
            {header('symbol','Asset')}
            {header('date','Date')}
            {header('matchedQty','Qty')}
            {header('proceeds','Proceeds')}
            {header('cost','Cost')}
            {header('heldDays','Held Days')}
            {header('eligible','Eligible')}
            {header('rawGain','Raw Gain')}
            {header('discountedGain','Disc. Gain')}
          </tr>
        </thead>
        <tbody>
          {sorted.map((d,i)=>(
            <tr key={i}>
              <td>{d.symbol}</td>
              <td>{fDate(d.date)}</td>
              <td>{d.matchedQty}</td>
              <td>{fAUD(d.proceeds)}</td>
              <td>{fAUD(d.cost)}</td>
              <td>{d.heldDays}</td>
              <td className={d.eligible?'tag-green':'tag-red'}>
                {d.eligible ? 'Yes' : 'No'}
              </td>
              <td className={d.rawGain>=0?'tag-green':'tag-red'}>{fAUD(d.rawGain)}</td>
              <td className={d.discountedGain>=0?'tag-green':'tag-red'}>{fAUD(d.discountedGain)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
