import {
    MousePointer, XCircle, AlertOctagon, Keyboard, Shuffle,
    Palette, Lightbulb, X, UserCheck, Play, Square, Circle
} from 'lucide-react';

const EVENT_CONFIG = {
    click:              { color: 'var(--blue)',       Icon: MousePointer,  label: 'Клік' },
    dead_click:         { color: 'var(--red)',        Icon: XCircle,       label: 'Мертвий клік' },
    frustration_click:  { color: 'var(--red)',        Icon: AlertOctagon,  label: 'Клік-фрустрація' },
    keydown:            { color: 'var(--text-muted)', Icon: Keyboard,      label: 'Клавіша' },
    mode_switch:        { color: 'var(--orange)',     Icon: Shuffle,       label: 'Зміна режиму' },
    theme_switch:       { color: 'var(--accent)',     Icon: Palette,       label: 'Зміна теми' },
    hint_shown:         { color: 'var(--purple)',     Icon: Lightbulb,     label: 'Підказка' },
    hint_dismissed:     { color: 'var(--purple)',     Icon: X,             label: 'Підказку закрито' },
    onboarding:         { color: 'var(--green)',      Icon: UserCheck,     label: 'Онбординг' },
    session_start:      { color: 'var(--green)',      Icon: Play,          label: 'Початок сесії' },
    session_end:        { color: 'var(--red)',        Icon: Square,        label: 'Кінець сесії' },
};

const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const EventTimeline = ({ events = [], limit = 200 }) => {
    if (!events.length) return <div className="empty">Подій ще немає</div>;

    const visible = events.slice(0, limit);

    return (
        <div className="timeline">
            {visible.map((ev, i) => {
                const cfg = EVENT_CONFIG[ev.eventType] || {
                    color: 'var(--text-muted)', Icon: Circle, label: ev.eventType
                };
                const meta = [];
                if (ev.uiModeAtTime) meta.push(ev.uiModeAtTime);
                if (ev.themeAtTime)  meta.push(ev.themeAtTime === 'dark' ? 'темна тема' : 'світла тема');
                if (ev.targetElement) meta.push(ev.targetElement);
                if (ev.metadata?.from && ev.metadata?.to) {
                    meta.push(`${ev.metadata.from} → ${ev.metadata.to}`);
                }

                return (
                    <div key={ev.id || i} className="timeline-item">
                        <div className="timeline-dot" style={{ background: cfg.color }} />
                        <div className="timeline-time">{formatTime(ev.timestamp)}</div>
                        <div className="timeline-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <cfg.Icon size={13} style={{ color: cfg.color, flexShrink: 0 }} />
                            <span>{cfg.label}</span>
                            {ev.x != null && (
                                <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>
                                    ({Math.round(ev.x)}, {Math.round(ev.y)})
                                </span>
                            )}
                        </div>
                        {meta.length > 0 && (
                            <div className="timeline-meta">{meta.join(' · ')}</div>
                        )}
                    </div>
                );
            })}
            {events.length > limit && (
                <div className="empty" style={{ padding: '12px', fontSize: 11 }}>
                    Показано {limit} з {events.length} подій
                </div>
            )}
        </div>
    );
};

export default EventTimeline;
