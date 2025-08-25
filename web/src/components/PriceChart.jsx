import React from 'react';
import { LineChart, XAxis, YAxis, Tooltip, Line, ResponsiveContainer } from 'recharts';


export default function PriceChart({ data }) {
    // expects array of [ts, o, h, l, c]
    const rows = (data || []).map(d => ({ t: new Date(d[0]).toLocaleTimeString(), c: d[4] }));
    return (
        <div className="card">
            <h3 style={{ marginTop: 0 }}>Live Price</h3>
            <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                    <LineChart data={rows}>
                        <XAxis dataKey="t" hide />
                        <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8' }} />
                        <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1f2937', color: '#e5e7eb' }} />
                        <Line type="monotone" dataKey="c" dot={false} strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}