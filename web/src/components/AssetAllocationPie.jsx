import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AssetAllocationPie({ positions = [] }) {
  const total = positions.reduce((s,p)=>s+p.value,0);
  const data = positions.map(p=>({ name: p.symbol, value: p.value }));
  return (
    <div className="card">
      <h3 style={{marginTop:0}}>Asset Allocation</h3>
      <div style={{width:'100%', height:280}}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius={100} label={({name, value}) =>
              `${name} ${(value/Math.max(total,1)*100).toFixed(1)}%`} >
              {data.map((_,i)=><Cell key={i} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
