import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchSessions, fetchStats, fetchExportAll, fetchExportCsv, deleteSession } from '../api/researchApi';
import { RefreshCw, ChevronLeft, ChevronRight, AlertTriangle, Check, X, Sun, Moon, Download, Trash2 } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import ModeComparisonBar from '../components/ModeComparisonBar';
import ThemeComparisonBar from '../components/ThemeComparisonBar';

const STATUS_LABELS = {
    completed: 'Завершена', active: 'Активна', abandoned: 'Перервана'
};
const BADGE_MAP = {
    completed: 'badge-completed', active: 'badge-active', abandoned: 'badge-abandoned'
};

const formatDur = (sec) => {
    if (!sec) return '—';
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return m > 0 ? `${m}хв ${s}с` : `${s}с`;
};

const SessionsPage = () => {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [stats, setStats]       = useState(null);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState('');
    const [page, setPage]         = useState(1);
    const [total, setTotal]       = useState(0);
    const [statusFilter, setStatusFilter] = useState('');
    const limit = 15;

    const load = async () => {
        setLoading(true);
        setError('');
        try {
            const [sess, st] = await Promise.all([
                fetchSessions({ page, limit, status: statusFilter || undefined }),
                fetchStats()
            ]);
            setSessions(sess.sessions || []);
            setTotal(sess.total || 0);
            setStats(st);
        } catch (err) {
            setError(err.response?.data?.error || 'Помилка завантаження');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [page, statusFilter]);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm('Ви впевнені, що хочете видалити цю сесію?')) return;
        try {
            await deleteSession(id);
            load();
        } catch (err) {
            alert(err.response?.data?.error || 'Помилка видалення');
        }
    };

    const handleExportAllJson = async () => {
        try {
            const data = await fetchExportAll();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `research_export_all_${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            alert('Помилка експорту даних: ' + (e.message || ''));
        }
    };

    const handleExportAllCsv = async () => {
        try {
            const blob = await fetchExportCsv();
            const url = URL.createObjectURL(new Blob([blob], { type: 'text/csv;charset=utf-8;' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = `ux_metrics_export_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            alert('Помилка експорту CSV: ' + (e.message || ''));
        }
    };

    const totalPages = Math.ceil(total / limit);

    return (
        <div className="page fade-up">
            <div className="stats-grid">
                <StatsCard
                    label="Всього сесій"
                    value={stats?.totalSessions ?? '…'}
                    color="var(--text)"
                />
                <StatsCard
                    label="Завершено"
                    value={stats?.completedSessions ?? '…'}
                    color="var(--green)"
                    sub={stats?.completionRate}
                />
                <StatsCard
                    label="Середня тривалість"
                    value={stats ? formatDur(parseFloat(stats.avgDurationSeconds)) : '…'}
                    color="var(--blue)"
                />
                <StatsCard
                    label="Режими"
                    value={stats?.modeComparison?.length ?? '…'}
                    color="var(--orange)"
                    sub="активних конфігурацій"
                />
            </div>

            <div className="charts-grid" style={{ marginBottom: 28 }}>
                <div className="card">
                    <div className="card-title">Порівняння режимів (ISO 9241-11)</div>
                    <ModeComparisonBar data={stats?.modeComparison || []} />
                </div>
                <div className="card">
                    <div className="card-title">Порівняння тем (Dark vs Light)</div>
                    <ThemeComparisonBar data={stats?.themeComparison || []} />
                </div>
            </div>

            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                    <div className="card-title" style={{ margin: 0 }}>Сесії ({total})</div>
                    <div className="filters-bar" style={{ margin: 0 }}>
                        <select
                            className="filter-select"
                            value={statusFilter}
                            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                        >
                            <option value="">Всі статуси</option>
                            <option value="active">Активна</option>
                            <option value="completed">Завершена</option>
                            <option value="abandoned">Перервана</option>
                        </select>
                        <button className="btn btn-ghost" onClick={load} title="Оновити таблицю">
                            <RefreshCw size={14} /> Оновити
                        </button>
                        <button className="btn btn-ghost" onClick={handleExportAllJson} title="Експортувати повні дані всіх сесій у JSON">
                            <Download size={14} /> Експорт всього (JSON)
                        </button>
                        <button className="btn btn-ghost" onClick={handleExportAllCsv} title="Експортувати всі UX-метрики у CSV">
                            <Download size={14} /> Метрики (CSV)
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="spinner" />
                ) : error ? (
                    <div className="empty" style={{ color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <AlertTriangle size={16} /> {error}
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="empty">Сесій ще немає</div>
                ) : (
                    <>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Токен</th>
                                        <th>Початок</th>
                                        <th>Тривалість</th>
                                        <th>Новий</th>
                                        <th>Режим</th>
                                        <th>Тема</th>
                                        <th>Статус</th>
                                        <th>Дії</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sessions.map(s => (
                                        <tr key={s.id} onClick={() => navigate(`/sessions/${s.id}`)}>
                                            <td>
                                                <span style={{ fontWeight: 700 }}>#{s.id}</span>
                                                {s.deviceInfo?.respondent && (
                                                    <span style={{ marginLeft: 6, fontWeight: 600, color: 'var(--accent)', fontSize: 12 }}>
                                                        {s.deviceInfo.respondent}
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                                    {s.sessionToken?.slice(0, 8)}…
                                                </span>
                                            </td>
                                            <td>{new Date(s.startTime).toLocaleString('uk-UA')}</td>
                                            <td>{formatDur(s.durationSeconds)}</td>
                                            <td style={{ textAlign: 'center' }}>
                                                {s.isNewUser === true
                                                    ? <Check size={14} style={{ color: 'var(--green)' }} />
                                                    : s.isNewUser === false
                                                        ? <X size={14} style={{ color: 'var(--text-muted)' }} />
                                                        : '—'}
                                            </td>
                                            <td>
                                                <span className={`badge ${
                                                    s.initialUiMode === 'ПІДТРИМКА' ? 'badge-assisted' :
                                                    s.initialUiMode === 'СТАНДАРТ'  ? 'badge-standard' :
                                                    'badge-static'
                                                }`}>{s.initialUiMode || '—'}</span>
                                            </td>
                                            <td>
                                                <span className={`badge ${s.themePreference === 'light' ? 'badge-light' : 'badge-dark'}`}
                                                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                                    {s.themePreference === 'light'
                                                        ? <><Sun size={10} /> Світла</>
                                                        : <><Moon size={10} /> Темна</>}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${BADGE_MAP[s.status] || ''}`}>
                                                    {STATUS_LABELS[s.status] || s.status}
                                                </span>
                                            </td>
                                            <td onClick={e => e.stopPropagation()}>
                                                <button
                                                    className="btn btn-ghost"
                                                    onClick={(e) => handleDelete(e, s.id)}
                                                    style={{ padding: '4px', color: 'var(--red)', opacity: 0.8 }}
                                                    title="Видалити сесію"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="pagination">
                                <button className="btn btn-ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                                    <ChevronLeft size={14} /> Назад
                                </button>
                                <span>Сторінка {page} з {totalPages}</span>
                                <button className="btn btn-ghost" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                                    Далі <ChevronRight size={14} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default SessionsPage;
