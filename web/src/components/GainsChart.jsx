import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { fAUD } from '../api/format';

export default function GainsChart({ disposals = [] }) {
  // group by month: YYYY-MM
  const byMonth = {};
  for (const d of disposals) {
    const dt = new Date(d.date);
    const key = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}`;
    byMonth[key] = (byMonth[key] || 0) + d.discountedGain;
  }
  const data = Object.entries(byMonth).map(([m, v]) => ({ month: m, gain: v }));

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>Discounted Gains by Month</h3>
      <div style={{width:'100%', height:280}}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(val)=>fAUD(val)} />
            <Bar dataKey="gain" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
