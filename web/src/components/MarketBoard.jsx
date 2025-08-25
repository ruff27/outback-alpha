import React from 'react';
import api from '../api/client';

function Row({ name, symbol, price, change, image }) {
  const pos = (change ?? 0) >= 0;
  return (
    <div className="row" style={{justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,.06)'}}>
      <div className="row" style={{gap:8, alignItems:'center'}}>
        {image && <img src={image} width={20} height={20} style={{borderRadius:4}} alt="" />}
        <strong>{name || symbol}</strong>
        {name && <span className="muted">({symbol})</span>}
      </div>
      <div className="row" style={{gap:12}}>
        <span>{(price ?? 0).toLocaleString(undefined,{style:'currency',currency:'USD'})}</span>
        <span style={{color: pos ? '#22c55e' : '#ef4444'}}>{(change ?? 0).toFixed(2)}%</span>
      </div>
    </div>
  );
}

export default function MarketBoard(){
  const [cryptos, setCryptos] = React.useState([]);
  const [stocks, setStocks] = React.useState([]);

  React.useEffect(()=>{
    api.get('/api/crypto/top', { params: { limit: 20, vs: 'usd' } }).then(r=>setCryptos(r.data));
    api.get('/api/stocks/quotes').then(r=>setStocks(r.data));
  },[]);

  return (
    <div className="grid grid-2">
      <div className="card">
        <h3 style={{marginTop:0}}>Top Crypto (by mcap)</h3>
        {cryptos.map(c=>(
          <Row key={c.id} name={c.name} symbol={c.symbol} price={c.price} change={c.change24h} image={c.image} />
        ))}
      </div>
      <div className="card">
        <h3 style={{marginTop:0}}>Stocks Watchlist</h3>
        {stocks.map(s=>(
          <Row key={s.symbol} symbol={s.symbol} price={s.price} change={s.change} />
        ))}
      </div>
    </div>
  );
}
