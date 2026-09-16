import { useEffect, useState } from 'react';
import { Eye, Maximize, Sparkles, ArrowUpDown, Rocket, Ban, Zap } from 'lucide-react';
import { fetchAdaptationConfig, updateAdaptationConfig } from '../api/researchApi';

const ADAPTATION_TYPES = [
    {
        key: 'focus',
        name: 'Focus — Затухання',
        badge: 'Focus',
        badgeColor: 'var(--accent)',
        desc: 'Приглушує другорядні блоки при зростанні когнітивного навантаження.',
        Icon: Eye
    },
    {
        key: 'scale',
        name: 'Scale — Масштабування',
        badge: 'Scale',
        badgeColor: 'var(--blue)',
        desc: 'Збільшує цільові кнопки при помилках, масштабує карту м\'язів.',
        Icon: Maximize
    },
    {
        key: 'highlight',
        name: 'Highlight — Підсвічення',
        badge: 'Highlight',
        badgeColor: 'var(--purple)',
        desc: 'Неонові рамки та пульсуючі контури навколо активних зон.',
        Icon: Sparkles
    },
    {
        key: 'sort',
        name: 'Sort — Сортування',
        badge: 'Sort',
        badgeColor: 'var(--green)',
        desc: 'Динамічне ранжування вправ у каталозі за пріоритетом.',
        Icon: ArrowUpDown
    }
];

const PRESETS = [
    {
        id: 'all_on',
        name: 'Повна адаптація',
        desc: 'Усі 4 типи увімкнено',
        Icon: Rocket,
        config: { focus: true, scale: true, highlight: true, sort: true }
    },
    {
        id: 'all_off',
        name: 'Статика',
        desc: 'Усі 4 типи вимкнено',
        Icon: Ban,
        config: { focus: false, scale: false, highlight: false, sort: false }
    },
    {
        id: 'focus_only',
        name: 'Тільки Focus',
        desc: 'Затухання другорядних блоків',
        Icon: Eye,
        config: { focus: true, scale: false, highlight: false, sort: false }
    },
    {
        id: 'scale_only',
        name: 'Тільки Scale',
        desc: 'Масштабування кнопок та карти',
        Icon: Maximize,
        config: { focus: false, scale: true, highlight: false, sort: false }
    },
    {
        id: 'highlight_only',
        name: 'Тільки Highlight',
        desc: 'Пульсуючі рамки фокусу',
        Icon: Sparkles,
        config: { focus: false, scale: false, highlight: true, sort: false }
    },
    {
        id: 'sort_only',
        name: 'Тільки Sort',
        desc: 'Пріоритизація каталогу',
        Icon: ArrowUpDown,
        config: { focus: false, scale: false, highlight: false, sort: true }
    }
];

const AdaptationControlPage = () => {
    const [config, setConfig] = useState({
        focus: true,
        scale: true,
        highlight: true,
        sort: true
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [streamConnected, setStreamConnected] = useState(false);

    const loadConfig = async () => {
        try {
            setLoading(true);
            const data = await fetchAdaptationConfig();
            if (data) {
                setConfig({
                    focus: data.focus ?? true,
                    scale: data.scale ?? true,
                    highlight: data.highlight ?? true,
                    sort: data.sort ?? true
                });
            }
        } catch (e) {
            console.error('Failed to load adaptation config', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadConfig();

        let eventSource = null;
        try {
            eventSource = new EventSource('http://localhost:3001/api/research/adaptation-stream');
            eventSource.onopen = () => setStreamConnected(true);
            eventSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data) {
                        setConfig({
                            focus: data.focus ?? true,
                            scale: data.scale ?? true,
                            highlight: data.highlight ?? true,
                            sort: data.sort ?? true
                        });
                    }
                } catch (err) {}
            };
            eventSource.onerror = () => setStreamConnected(false);
        } catch (e) {
            setStreamConnected(false);
        }

        return () => {
            if (eventSource) eventSource.close();
        };
    }, []);

    const handleToggle = async (key) => {
        const nextVal = !config[key];
        const newConfig = { ...config, [key]: nextVal };
        setConfig(newConfig);
        await saveConfigChanges({ [key]: nextVal });
    };

    const handleApplyPreset = async (preset) => {
        setConfig(preset.config);
        await saveConfigChanges(preset.config);
    };

    const saveConfigChanges = async (updates) => {
        try {
            setSaving(true);
            await updateAdaptationConfig(updates);
            setStatusMessage(`Збережено о ${new Date().toLocaleTimeString()}`);
            setTimeout(() => setStatusMessage(''), 4000);
        } catch (e) {
            setStatusMessage('Помилка відправки змін');
        } finally {
            setSaving(false);
        }
    };

    const activeCount = [config.focus, config.scale, config.highlight, config.sort].filter(Boolean).length;

    return (
        <div className="page fade-up" style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.3px' }}>
                        Керування адаптаціями
                    </h1>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        Миттєве застосування на екранах користувачів
                    </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 12px',
                        background: 'var(--card)',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                        fontSize: 11,
                        fontWeight: 700
                    }}>
                        <div style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: streamConnected ? 'var(--green)' : 'var(--orange)',
                            boxShadow: streamConnected ? '0 0 8px var(--green)' : 'none'
                        }} />
                        <span>{streamConnected ? 'Live' : 'Offline'}</span>
                    </div>

                    <span style={{
                        padding: '6px 12px',
                        background: 'var(--accent-dim)',
                        color: 'var(--accent)',
                        borderRadius: 'var(--radius)',
                        fontSize: 11,
                        fontWeight: 900,
                        border: '1px solid var(--accent)'
                    }}>
                        {activeCount}/4
                    </span>
                </div>
            </div>

            {statusMessage && (
                <div style={{
                    padding: '10px 16px',
                    background: 'var(--accent-dim)',
                    border: '1px solid var(--accent)',
                    borderRadius: 'var(--radius)',
                    color: 'var(--text)',
                    fontSize: 12,
                    fontWeight: 700,
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                }}>
                    <Zap size={14} /> {statusMessage}
                </div>
            )}

            <div className="card" style={{ marginBottom: 24 }}>
                <div className="card-title" style={{ marginBottom: 14 }}>Пресети</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                    {PRESETS.map(preset => {
                        const isSelected = ['focus', 'scale', 'highlight', 'sort'].every(k => preset.config[k] === config[k]);
                        return (
                            <button
                                key={preset.id}
                                onClick={() => handleApplyPreset(preset)}
                                style={{
                                    textAlign: 'left',
                                    padding: '14px',
                                    background: isSelected ? 'var(--accent-dim)' : 'var(--overlay)',
                                    border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                                    borderRadius: 'var(--radius)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    color: 'var(--text)',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 10
                                }}
                            >
                                <preset.Icon size={16} style={{ color: isSelected ? 'var(--accent)' : 'var(--text-muted)', marginTop: 1, flexShrink: 0 }} />
                                <div>
                                    <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 2, color: isSelected ? 'var(--accent)' : 'var(--text)' }}>
                                        {preset.name}
                                    </div>
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.3 }}>
                                        {preset.desc}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="card">
                <div className="card-title" style={{ marginBottom: 18 }}>Типи адаптації</div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {ADAPTATION_TYPES.map(item => {
                        const isEnabled = Boolean(config[item.key]);
                        return (
                            <div
                                key={item.key}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '16px 20px',
                                    background: isEnabled ? 'var(--card-hover)' : 'var(--overlay)',
                                    border: isEnabled ? '1px solid var(--border-mid)' : '1px solid var(--border)',
                                    borderRadius: 'var(--radius-lg)',
                                    transition: 'all 0.25s ease'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, paddingRight: 24 }}>
                                    <div style={{
                                        width: 42,
                                        height: 42,
                                        borderRadius: 'var(--radius)',
                                        background: isEnabled ? item.badgeColor + '20' : 'var(--overlay)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: isEnabled ? `1px solid ${item.badgeColor}50` : '1px solid var(--border)',
                                        flexShrink: 0,
                                        color: isEnabled ? item.badgeColor : 'var(--text-2)'
                                    }}>
                                        <item.Icon size={20} />
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                            <h3 style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>
                                                {item.name}
                                            </h3>
                                            <span style={{
                                                fontSize: 9,
                                                fontWeight: 900,
                                                textTransform: 'uppercase',
                                                padding: '2px 6px',
                                                borderRadius: 4,
                                                background: item.badgeColor + '25',
                                                color: item.badgeColor,
                                                border: `1px solid ${item.badgeColor}40`
                                            }}>
                                                {item.badge}
                                            </span>
                                        </div>
                                        <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>
                                            {item.desc}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleToggle(item.key)}
                                    style={{
                                        width: 48,
                                        height: 26,
                                        borderRadius: 999,
                                        background: isEnabled ? 'var(--accent)' : 'var(--border-mid)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        padding: 2,
                                        transition: 'background 0.25s ease',
                                        flexShrink: 0
                                    }}
                                >
                                    <div style={{
                                        width: 22,
                                        height: 22,
                                        borderRadius: '50%',
                                        background: '#ffffff',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
                                        transform: isEnabled ? 'translateX(22px)' : 'translateX(0)',
                                        transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                                    }} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default AdaptationControlPage;
