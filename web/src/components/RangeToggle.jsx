import React from 'react';

export default function RangeToggle({ value, onChange }){
  const ranges = ['1D','7D','30D','1Y'];
  return (
    <div className="toolbar" style={{marginTop:8}}>
      {ranges.map(r=>(
        <button key={r} className="btn" style={{background: value===r ? '#1d4ed8':'#334155'}}
                onClick={()=>onChange(r)}>{r}</button>
      ))}
    </div>
  );
}
