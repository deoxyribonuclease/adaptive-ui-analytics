const StatsCard = ({ label, value, sub, color = 'var(--accent)', badge, badgeClass }) => (
    <div className="stat-card fade-up">
        <div className="stat-label">{label}</div>
        <div className="stat-value" style={{ color }}>{value ?? '—'}</div>
        {sub && <div className="stat-sub">{sub}</div>}
        {badge && <span className={`badge ${badgeClass || ''}`}>{badge}</span>}
    </div>
);

export default StatsCard;
