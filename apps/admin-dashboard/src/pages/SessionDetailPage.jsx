import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchExport, fetchExportCsv, renameRespondent, terminateSession, deleteSession } from '../api/researchApi';
import { ArrowLeft, Download, AlertTriangle, Check, Sun, Moon, Pencil, X, Save, Trash2, StopCircle } from 'lucide-react';
import UXMetricsChart from '../components/UXMetricsChart';
import ModeComparisonBar from '../components/ModeComparisonBar';
import ThemeComparisonBar from '../components/ThemeComparisonBar';
import EventTimeline from '../components/EventTimeline';

const LINES_OPTIONS = [
    { key: 'uxScore',       label: 'UX Score' },
    { key: 'cognitiveLoad', label: 'Когн. навантаження' },
    { key: 'effectiveness', label: 'Ефективність' },
    { key: 'efficiency',    label: 'Ефіційність' },
    { key: 'satisfaction',  label: 'Задоволеність' },
    { key: 'reward',        label: 'MBRL Reward' },
];

const formatDur = (sec) => {
    if (!sec) return '—';
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return m > 0 ? `${m}хв ${s}с` : `${s}с`;
};

const aggregateByMode = (metrics) => {
    const map = {};
    metrics.forEach(m => {
        const mode = m.uiModeAtTime || 'N/A';
        if (!map[mode]) map[mode] = { uiModeAtTime: mode, scores: [], cls: [], recs: 0 };
        map[mode].scores.push(m.uxScore || 0);
        map[mode].cls.push(m.cognitiveLoad || 0);
        map[mode].recs++;
    });
    return Object.values(map).map(v => ({
        uiModeAtTime:  v.uiModeAtTime,
        avgUxScore:    v.scores.reduce((s,x) => s+x,0) / v.scores.length,
        avgCognitiveLoad: v.cls.reduce((s,x) => s+x,0) / v.cls.length,
        recordCount:   v.recs
    }));
};

const aggregateByTheme = (metrics) => {
    const map = {};
    metrics.forEach(m => {
        const t = m.themeAtTime || 'dark';
        if (!map[t]) map[t] = { themeAtTime: t, scores: [], eff: [], effi: [], recs: 0 };
        map[t].scores.push(m.uxScore || 0);
        map[t].eff.push(m.effectiveness || 0);
        map[t].effi.push(m.efficiency || 0);
        map[t].recs++;
    });
    return Object.values(map).map(v => ({
        themeAtTime:      v.themeAtTime,
        avgUxScore:       v.scores.reduce((s,x)=>s+x,0) / v.scores.length,
        avgEffectiveness: v.eff.reduce((s,x)=>s+x,0) / v.eff.length,
        avgEfficiency:    v.effi.reduce((s,x)=>s+x,0) / v.effi.length,
        recordCount:      v.recs
    }));
};

const SessionDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData]         = useState(null);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState('');
    const [activeLines, setActiveLines] = useState(['uxScore', 'cognitiveLoad', 'effectiveness']);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        let intervalId = null;

        const load = async (isPoll = false) => {
            if (!isPoll) setLoading(true);
            try {
                const report = await fetchExport(id);
                setData(report);

                if (report?.session?.status === 'active') {
                    if (!intervalId) {
                        intervalId = setInterval(() => load(true), 2000);
                    }
                } else if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
            } catch (err) {
                if (!isPoll) setError(err.response?.data?.error || 'Помилка завантаження');
            } finally {
                if (!isPoll) setLoading(false);
            }
        };

        load();

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [id]);

    const handleExportJson = () => {
        if (!data) return;
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `session_${id}_export.json`;
        a.click();
    };

    const handleExportCsv = async () => {
        try {
            const blob = await fetchExportCsv();
            const url = URL.createObjectURL(new Blob([blob], { type: 'text/csv;charset=utf-8;' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = `ux_metrics_all.csv`;
            a.click();
            URL.revokeObjectURL(url);
        } catch {}
    };

    const toggleLine = (key) => {
        setActiveLines(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const [editingName, setEditingName]   = useState(false);
    const [nameValue, setNameValue]       = useState('');
    const [nameSaving, setNameSaving]     = useState(false);
    const [nameError, setNameError]       = useState('');

    const startEdit = () => {
        setNameValue(data?.session?.deviceInfo?.respondent || '');
        setNameError('');
        setEditingName(true);
    };

    const cancelEdit = () => { setEditingName(false); setNameError(''); };

    const saveEdit = async () => {
        if (!nameValue.trim()) { setNameError('Ім\'я не може бути порожнім'); return; }
        setNameSaving(true);
        try {
            await renameRespondent(id, nameValue.trim());
            setData(prev => ({
                ...prev,
                session: {
                    ...prev.session,
                    deviceInfo: { ...prev.session.deviceInfo, respondent: nameValue.trim() }
                }
            }));
            setEditingName(false);
        } catch (e) {
            setNameError(e.response?.data?.error || 'Помилка збереження');
        } finally {
            setNameSaving(false);
        }
    };

    const handleTerminate = async () => {
        if (!window.confirm('Примусово завершити цю сесію?')) return;
        setActionLoading(true);
        try {
            await terminateSession(id);
            const report = await fetchExport(id);
            setData(report);
        } catch (e) {
            alert(e.response?.data?.error || 'Помилка');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('УВАГА: Ви впевнені, що хочете остаточно видалити цю сесію та всі її дані? Цю дію неможливо скасувати.')) return;
        setActionLoading(true);
        try {
            await deleteSession(id);
            navigate('/');
        } catch (e) {
            alert(e.response?.data?.error || 'Помилка');
            setActionLoading(false);
        }
    };

    if (loading) return <div className="page"><div className="spinner" /></div>;
    if (error)   return (
        <div className="page empty" style={{ color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <AlertTriangle size={16} /> {error}
        </div>
    );
    if (!data)   return null;

    const { session, summary, adaptations = [], metrics = [], events = [] } = data;

    const modeAgg  = aggregateByMode(metrics);
    const themeAgg = aggregateByTheme(metrics);

    const lastMetric = metrics[metrics.length - 1];

    return (
        <div className="page fade-up">
            <div className="detail-header">
                <div>
                    <button className="btn btn-ghost" onClick={() => navigate('/')} style={{ marginBottom: 12 }}>
                        <ArrowLeft size={14} /> Назад
                    </button>
                    <div className="detail-title" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span>Сесія #{session.id} {session.deviceInfo?.respondent ? `· ${session.deviceInfo.respondent}` : ''}</span>
                        {session.status === 'active' && (
                            <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                fontSize: 11, fontWeight: 700, color: 'var(--red)',
                                background: 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: 12, textTransform: 'uppercase'
                            }}>
                                <span style={{
                                    width: 6, height: 6, borderRadius: '50%', background: 'var(--red)',
                                    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                                }} />
                                В прямому ефірі
                            </span>
                        )}
                    </div>
                    <div className="detail-meta mono">{session.sessionToken}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    {session.status === 'active' && (
                        <button className="btn btn-ghost" onClick={handleTerminate} disabled={actionLoading} style={{ color: 'var(--orange)' }}>
                            <StopCircle size={14} /> Завершити
                        </button>
                    )}
                    <button className="btn btn-ghost" onClick={handleDelete} disabled={actionLoading} style={{ color: 'var(--red)' }}>
                        <Trash2 size={14} /> Видалити
                    </button>
                    <button className="btn btn-ghost" onClick={handleExportJson}>
                        <Download size={14} /> JSON
                    </button>
                    <button className="btn btn-ghost" onClick={handleExportCsv}>
                        <Download size={14} /> CSV
                    </button>
                </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
                <div className="info-grid">
                    <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                        <span className="info-label">Респондент</span>
                        {editingName ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                <input
                                    type="text"
                                    value={nameValue}
                                    onChange={e => setNameValue(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                                    autoFocus
                                    style={{
                                        padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)',
                                        background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13,
                                        minWidth: 180,
                                    }}
                                />
                                <button className="btn btn-ghost" onClick={saveEdit} disabled={nameSaving} style={{ padding: '4px 8px', fontSize: 11 }}>
                                    <Save size={13} /> {nameSaving ? '...' : 'Зберегти'}
                                </button>
                                <button className="btn btn-ghost" onClick={cancelEdit} style={{ padding: '4px 8px', fontSize: 11 }}>
                                    <X size={13} /> Скасувати
                                </button>
                                {nameError && <span style={{ color: 'var(--red)', fontSize: 11 }}>{nameError}</span>}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span className="info-value" style={{ color: 'var(--accent)' }}>
                                    {session.deviceInfo?.respondent || '—'}
                                </span>
                                <button
                                    className="btn btn-ghost"
                                    onClick={startEdit}
                                    title="Перейменувати респондента"
                                    style={{ padding: '2px 6px', fontSize: 10, opacity: 0.7 }}
                                >
                                    <Pencil size={11} />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="info-item">
                        <span className="info-label">Початок</span>
                        <span className="info-value">{new Date(session.startTime).toLocaleString('uk-UA')}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Тривалість</span>
                        <span className="info-value">{formatDur(session.durationSeconds)}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Статус</span>
                        <span className="info-value">{session.status}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Новий користувач</span>
                        <span className="info-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {session.isNewUser === true
                                ? <><Check size={14} style={{ color: 'var(--green)' }} /> Так</>
                                : session.isNewUser === false ? 'Ні' : '—'}
                        </span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Початковий режим</span>
                        <span className="info-value">{session.initialUiMode || '—'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Тема</span>
                        <span className="info-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {session.themePreference === 'light'
                                ? <><Sun size={14} /> Світла</>
                                : <><Moon size={14} /> Темна</>}
                        </span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Браузер</span>
                        <span className="info-value">{session.deviceInfo?.browser || '—'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Екран</span>
                        <span className="info-value mono" style={{ fontSize: 12 }}>{session.deviceInfo?.screen || '—'}</span>
                    </div>
                </div>

                {data.exportedJson?.taskTimes && (
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', paddingTop: 14, borderTop: '1px solid var(--border)', marginBottom: 14 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', width: '100%' }}>
                            Показники завдань за сценарієм (Т1–Т5)
                        </div>
                        <div className="info-item">
                            <span className="info-label">Т1 (Мапа)</span>
                            <span className="info-value">{data.exportedJson.taskTimes.T1_map_seconds} с</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Т2 (Вправа)</span>
                            <span className="info-value">{data.exportedJson.taskTimes.T2_exercise_seconds} с</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Т3 (Форма)</span>
                            <span className="info-value">{data.exportedJson.taskTimes.T3_form_seconds} с</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Т4 (Помилки)</span>
                            <span className="info-value">{data.exportedJson.taskTimes.T4_errors_count}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Т5-Δ (Навчання)</span>
                            <span className="info-value" style={{ color: 'var(--green)' }}>{data.exportedJson.taskTimes.T5_learning_delta_pct}%</span>
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    {[
                        { label: 'Події', value: summary.totalEvents,          color: 'var(--blue)'   },
                        { label: 'Снімки метрик', value: summary.totalMetricSnapshots, color: 'var(--accent)'  },
                        { label: 'Адаптації', value: summary.totalAdaptations, color: 'var(--orange)' },
                        { label: 'Сер. UX Score', value: summary.avgUxScore ? `${parseFloat(summary.avgUxScore).toFixed(1)}/100` : '—', color: 'var(--green)' },
                        { label: 'Сер. Когн. навантаж.', value: summary.avgCognitiveLoad ? `${(parseFloat(summary.avgCognitiveLoad)*100).toFixed(1)}%` : '—', color: 'var(--red)' },
                    ].map(s => (
                        <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)' }}>{s.label}</span>
                            <span style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                    <div className="card-title" style={{ margin: 0 }}>UX Метрики у часі</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {LINES_OPTIONS.map(opt => (
                            <button
                                key={opt.key}
                                onClick={() => toggleLine(opt.key)}
                                className="btn btn-ghost"
                                style={{
                                    padding: '4px 10px', fontSize: 10,
                                    background: activeLines.includes(opt.key) ? 'var(--accent-dim)' : undefined,
                                    color:      activeLines.includes(opt.key) ? 'var(--accent)'     : undefined,
                                    borderColor: activeLines.includes(opt.key) ? 'rgba(0,0,0,0.1)' : undefined,
                                }}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
                <UXMetricsChart metrics={metrics} activeLines={activeLines} />
            </div>

            <div className="charts-grid" style={{ marginBottom: 20 }}>
                <div className="card">
                    <div className="card-title">Режими адаптації</div>
                    <ModeComparisonBar data={modeAgg} />
                </div>
                <div className="card">
                    <div className="card-title">Порівняння тем</div>
                    <ThemeComparisonBar data={themeAgg} />
                </div>
            </div>

            <div className="charts-grid">
                <div className="card">
                    <div className="card-title">Адаптації UI ({adaptations.length})</div>
                    {adaptations.length === 0 ? (
                        <div className="empty">Адаптацій ще немає</div>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Час</th>
                                        <th>З → До</th>
                                        <th>Тригер</th>
                                        <th>Success</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {adaptations.map(a => (
                                        <tr key={a.id}>
                                            <td className="mono" style={{ fontSize: 10 }}>
                                                {new Date(a.timestamp).toLocaleTimeString('uk-UA')}
                                            </td>
                                            <td>
                                                <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{a.fromMode || '—'}</span>
                                                <span style={{ margin: '0 4px', color: 'var(--accent)' }}>→</span>
                                                <strong style={{ fontSize: 11 }}>{a.toMode}</strong>
                                            </td>
                                            <td style={{ fontSize: 10, color: 'var(--text-muted)' }}>{a.trigger}</td>
                                            <td style={{ fontSize: 11, fontWeight: 600 }}>
                                                {a.worldModelState?.predictedSuccess != null
                                                    ? `${(a.worldModelState.predictedSuccess * 100).toFixed(0)}%`
                                                    : '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="card">
                    <div className="card-title">Стрічка подій ({events.length})</div>
                    <EventTimeline events={events} limit={150} />
                </div>
            </div>
        </div>
    );
};

export default SessionDetailPage;
