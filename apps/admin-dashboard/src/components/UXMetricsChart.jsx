import {
    LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';

const COLORS = {
    uxScore:        '#ccff00',
    cognitiveLoad:  '#ff6b6b',
    effectiveness:  '#4ade80',
    efficiency:     '#4a9eff',
    satisfaction:   '#a78bfa',
    reward:         '#ffaa5a',
};

const LABELS = {
    uxScore:        'UX Score (/100)',
    cognitiveLoad:  'Когн. навантаження',
    effectiveness:  'Ефективність',
    efficiency:     'Ефіційність',
    satisfaction:   'Задоволеність',
    reward:         'MBRL Reward',
};

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: 'var(--card)', border: '1px solid var(--border-mid)',
            borderRadius: 10, padding: '10px 14px', fontSize: 12
        }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'JetBrains Mono', fontSize: 10 }}>
                Тік #{label}
            </div>
            {payload.map(p => (
                <div key={p.dataKey} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-2)', flex: 1 }}>{LABELS[p.dataKey] || p.dataKey}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 600 }}>
                        {p.dataKey === 'uxScore'
                            ? Number(p.value).toFixed(1)
                            : (Number(p.value) * 100).toFixed(1) + '%'}
                    </span>
                </div>
            ))}
        </div>
    );
};

const UXMetricsChart = ({ metrics = [], activeLines = ['uxScore', 'cognitiveLoad', 'effectiveness'] }) => {
    if (!metrics.length) return <div className="empty">Метрик ще немає</div>;

    const data = metrics.map(m => ({
        tick: m.tickIndex,
        mode: m.uiModeAtTime,
        theme: m.themeAtTime,
        uxScore:       (m.uxScore || 0) / 100,
        cognitiveLoad:  m.cognitiveLoad  || 0,
        effectiveness:  m.effectiveness  || 0,
        efficiency:     m.efficiency     || 0,
        satisfaction:   m.satisfaction   || 0,
        reward:         m.reward         || 0,
    }));

    const modeChanges = [];
    data.forEach((d, i) => {
        if (i > 0 && d.mode !== data[i-1].mode) {
            modeChanges.push({ tick: d.tick, from: data[i-1].mode, to: d.mode });
        }
    });

    return (
        <div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                {activeLines.map(key => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
                        <span style={{ width: 16, height: 2, background: COLORS[key], borderRadius: 1, display: 'block' }} />
                        <span style={{ color: 'var(--text-2)' }}>{LABELS[key]}</span>
                    </div>
                ))}
                {modeChanges.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
                        <span style={{ width: 1, height: 14, background: 'var(--orange)', display: 'block' }} />
                        <span style={{ color: 'var(--text-muted)' }}>Зміна режиму</span>
                    </div>
                )}
            </div>

            <ResponsiveContainer width="100%" height={260}>
                <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                        dataKey="tick"
                        tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                        axisLine={false} tickLine={false}
                        label={{ value: 'Тік (×5с)', fill: 'var(--text-muted)', fontSize: 9, position: 'insideBottomRight', offset: -4 }}
                    />
                    <YAxis
                        domain={[0, 1]}
                        tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                        axisLine={false} tickLine={false}
                        tickFormatter={v => `${(v * 100).toFixed(0)}%`}
                    />
                    <Tooltip content={<CustomTooltip />} />

                    {modeChanges.map((c, i) => (
                        <ReferenceLine key={i} x={c.tick} stroke="var(--orange)" strokeDasharray="4 2"
                            label={{ value: c.to, fill: 'var(--orange)', fontSize: 9, position: 'top' }} />
                    ))}

                    {activeLines.map(key => (
                        <Line
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={COLORS[key]}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, strokeWidth: 0 }}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default UXMetricsChart;
