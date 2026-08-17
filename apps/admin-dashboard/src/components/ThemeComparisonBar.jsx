import { Sun, Moon } from 'lucide-react';

const THEME_CONFIG = {
    dark:  { fill: 'var(--purple)', cls: 'badge-dark',  label: 'Темна',  Icon: Moon },
    light: { fill: 'var(--accent)', cls: 'badge-light', label: 'Світла', Icon: Sun  },
};

const MetricBar = ({ label, value, fill }) => {
    const pct = Math.min((parseFloat(value) || 0) * 100, 100).toFixed(1);
    return (
        <div style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, color: 'var(--text-2)' }}>
                <span>{label}</span>
                <span style={{ fontWeight: 600 }}>{pct}%</span>
            </div>
            <div className="comp-bar-bg">
                <div className="comp-bar-fill" style={{ width: `${pct}%`, background: fill }} />
            </div>
        </div>
    );
};

const ThemeComparisonBar = ({ data = [] }) => {
    if (!data.length) return <div className="empty">Даних ще немає</div>;

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {data.map(d => {
                const theme = d.themeAtTime || 'dark';
                const cfg = THEME_CONFIG[theme] || THEME_CONFIG.dark;
                const uxScore = parseFloat(d.avgUxScore || 0).toFixed(1);
                const cl = d.avgCognitiveLoad != null ? (parseFloat(d.avgCognitiveLoad) * 100).toFixed(1) : null;
                const ht = d.avgHesitationTime != null ? Math.round(parseFloat(d.avgHesitationTime)) : null;

                return (
                    <div key={theme} style={{
                        background: 'var(--overlay)',
                        borderRadius: 'var(--radius)',
                        padding: '16px',
                        border: '1px solid var(--border)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <span className={`badge ${cfg.cls}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                <cfg.Icon size={12} /> {cfg.label}
                            </span>
                            <span style={{ fontSize: 22, fontWeight: 800, color: cfg.fill }}>
                                {uxScore}
                            </span>
                        </div>
                        <MetricBar label="Результативність (Eff)" value={d.avgEffectiveness} fill={cfg.fill} />
                        <MetricBar label="Продуктивність (Effic)" value={d.avgEfficiency}    fill={cfg.fill} />
                        {cl !== null && (
                            <MetricBar label="Когн. навантаження (CL)" value={parseFloat(d.avgCognitiveLoad)} fill="var(--red)" />
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 10 }}>
                            <span>{d.recordCount} знімків</span>
                            {ht !== null && <span>HT: <strong style={{ color: 'var(--text-2)' }}>{ht}мс</strong></span>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ThemeComparisonBar;
