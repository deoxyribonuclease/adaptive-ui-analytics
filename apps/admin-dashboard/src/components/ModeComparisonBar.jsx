const COLORS = {
    'ПІДТРИМКА': { fill: 'var(--orange)', bg: 'var(--orange-dim)', cls: 'badge-assisted' },
    'СТАНДАРТ':  { fill: 'var(--blue)',   bg: 'var(--blue-dim)',   cls: 'badge-standard' },
    'СТАТИКА':   { fill: 'var(--purple)', bg: 'var(--purple-dim)', cls: 'badge-static'   },
};

const ModeComparisonBar = ({ data = [] }) => {
    if (!data.length) return <div className="empty">Даних ще немає</div>;

    const maxScore = Math.max(...data.map(d => parseFloat(d.avgUxScore) || 0), 1);

    return (
        <div>
            {data.map(d => {
                const mode  = d.uiModeAtTime || '—';
                const score = parseFloat(d.avgUxScore  || 0).toFixed(1);
                const cl    = parseFloat(d.avgCognitiveLoad || 0).toFixed(3);
                const count = d.recordCount;
                const pct   = ((parseFloat(d.avgUxScore) || 0) / maxScore * 100).toFixed(1);
                const c = COLORS[mode] || { fill: 'var(--text-muted)', bg: 'var(--overlay)', cls: '' };

                const ht    = d.avgHesitationTime != null ? Math.round(parseFloat(d.avgHesitationTime)) : null;
                const pe    = d.avgPathEfficiency != null ? (parseFloat(d.avgPathEfficiency) * 100).toFixed(0) : null;
                const err   = d.avgErrorRate != null ? (parseFloat(d.avgErrorRate) * 100).toFixed(1) : null;

                return (
                    <div key={mode} className="comp-row" style={{ marginBottom: 14 }}>
                        <div className="comp-label">
                            <span>
                                <span className={`badge ${c.cls}`} style={{ marginRight: 8 }}>{mode}</span>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{count} знімків</span>
                            </span>
                            <span style={{ fontWeight: 700 }}>
                                UX {score}
                                <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 8 }}>
                                    CL {cl}
                                </span>
                            </span>
                        </div>
                        <div className="comp-bar-bg">
                            <div
                                className="comp-bar-fill"
                                style={{ width: `${pct}%`, background: c.fill }}
                            />
                        </div>
                        {(ht !== null || pe !== null || err !== null) && (
                            <div style={{ display: 'flex', gap: 12, fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                                {ht !== null && <span>HT: <strong style={{ color: 'var(--text-2)' }}>{ht}мс</strong></span>}
                                {pe !== null && <span>PE: <strong style={{ color: 'var(--text-2)' }}>{pe}%</strong></span>}
                                {err !== null && <span>ERR: <strong style={{ color: 'var(--text-2)' }}>{err}%</strong></span>}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default ModeComparisonBar;
