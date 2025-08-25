import React from 'react';
import api from '../api/client';

export default function SymbolSearchInput({ assetType='crypto', value, onSelect }) {
  const [query, setQuery] = React.useState(value || '');
  const [items, setItems] = React.useState([]);
  const [open, setOpen] = React.useState(false);

  React.useEffect(()=>{
    const id = setTimeout(async ()=>{
      if (!query) { setItems([]); return; }
      const { data } = await api.get('/api/symbols/search', { params: { q: query } });
      const src = assetType === 'crypto' ? data.crypto : data.stocks;
      setItems(src || []);
      setOpen(true);
    }, 200);
    return ()=>clearTimeout(id);
  }, [query, assetType]);

  function choose(item){
    setQuery(assetType==='crypto' ? item.id : item.symbol);
    setOpen(false);
    onSelect?.(assetType==='crypto'
      ? { id: item.id, display: `${item.name} (${item.symbol})` }
      : { id: item.symbol, display: `${item.symbol} — ${item.name}` }
    );
  }

  return (
    <div style={{position:'relative', width:'100%'}}>
      <input
        className="input"
        value={query}
        onChange={e=>setQuery(e.target.value)}
        onFocus={()=>query && setOpen(true)}
        placeholder={assetType==='crypto' ? 'bitcoin' : 'AAPL'}
        autoComplete="off"
      />
      {open && items.length>0 && (
        <div style={{
          position:'absolute', left:0, right:0, top:'100%', background:'#0f172a',
          border:'1px solid rgba(255,255,255,.08)', borderRadius:8, maxHeight:240, overflow:'auto', zIndex:20
        }}>
          {items.map((it,i)=>(
            <div key={i} onMouseDown={()=>choose(it)}
              style={{padding:'8px 10px', cursor:'pointer', borderBottom:'1px solid rgba(255,255,255,.06)'}}>
              {assetType==='crypto'
                ? (<><strong>{it.name}</strong> <span className="muted">({it.symbol})</span></>)
                : (<><strong>{it.symbol}</strong> <span className="muted">— {it.name}</span></>)
              }
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
