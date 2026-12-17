import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTelemetry } from './hooks/useTelemetry';
import { useMBRLAgent } from './hooks/useMBRLAgent';
import { useSession } from './hooks/useSession';
import { useAdaptiveUI } from './hooks/useAdaptiveUI';
import { UI_MODES, setUiMode, setCurrentPage, logInteraction, setActiveHint, completeGuideStep, resetRuntime } from './store/runtimeSlice';
import { setOnboardingChoice, updateBaseline, toggleObserver } from './store/appSlice';
import { persistor } from './store';

import AdaptiveWorkoutForm from './components/AdaptiveWorkoutForm';
import RoutineBuilder from './components/RoutineBuilder';
import MuscleMap from './components/MuscleMap';
import WorkoutHistory from './components/WorkoutHistory';
import HeatmapOverlay from './components/HeatmapOverlay';
import ThemeSwitcher from './components/ThemeSwitcher';

import { Beaker, BrainCircuit, Sparkles, X, Dumbbell, BarChart3, LogOut } from 'lucide-react';
import * as telemetryApi from './api/telemetryApi';

const ThemeSync = () => {
    const theme = useSelector(state => state.theme?.theme || 'dark');

    useEffect(() => {
        const root = document.documentElement;
        root.classList.remove('dark', 'light');
        root.classList.add(theme);
    }, [theme]);

    return null;
};

const HintNotification = () => {
    const dispatch = useDispatch();
    const activeHint = useSelector(state => state.runtime.activeHint);
    const uiMode = useSelector(state => state.runtime.uiMode);
    const theme = useSelector(state => state.theme?.theme || 'dark');

    if (!activeHint || uiMode !== UI_MODES.ASSISTED) return null;

    const handleDismiss = () => {
        dispatch(logInteraction({ type: 'hint_dismissed', hintId: activeHint.id }));
        telemetryApi.postEvent({
            timestamp: Date.now(),
            eventType: 'hint_dismissed',
            uiModeAtTime: uiMode,
            themeAtTime: theme,
            metadata: { hintId: activeHint.id }
        });
        dispatch(activeHint.id === 'step4_guide' ? completeGuideStep() : setActiveHint(null));
    };

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4 animate-in slide-in-from-bottom-6 duration-300">
            <div className="bg-white dark:bg-[var(--color-card)] text-slate-900 dark:text-white p-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-blue-400 dark:border-accent/40 ring-2 ring-blue-500/10 dark:ring-accent/10 backdrop-blur-md">
                <div className="bg-blue-50 dark:bg-accent/15 text-blue-600 dark:text-accent p-2 rounded-xl shrink-0 border border-blue-200 dark:border-transparent">
                    <Sparkles size={16} />
                </div>
                <p className="text-xs font-bold leading-tight flex-1">{activeHint.text}</p>
                <button
                    onClick={handleDismiss}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors"
                >
                    <X size={14} />
                </button>
            </div>
        </div>
    );
};

const WelcomeModal = () => {
    const dispatch = useDispatch();
    const isComplete = useSelector(state => state.app.isOnboardingComplete);
    const uiMode = useSelector(state => state.runtime.uiMode);
    const theme = useSelector(state => state.theme?.theme || 'dark');

    if (isComplete) return null;

    const handleChoice = (isNew) => {
        dispatch(setOnboardingChoice(isNew));
        dispatch(resetRuntime());
        dispatch(setUiMode(isNew ? UI_MODES.ASSISTED : UI_MODES.STANDARD));
        dispatch(logInteraction({ type: 'onboarding', isNewUser: isNew }));

        telemetryApi.postEvent({
            timestamp: Date.now(),
            eventType: 'onboarding',
            uiModeAtTime: isNew ? UI_MODES.ASSISTED : UI_MODES.STANDARD,
            themeAtTime: theme,
            metadata: { isNewUser: isNew }
        });

        if (!isNew) {
            dispatch(updateBaseline({
                avgHesitation: 3000,
                avgPathEfficiency: 0.8,
                isCalibrated: true,
                calibrationPoints: 100
            }));
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-6">
            <div className="bg-white dark:bg-[var(--color-card)] border border-slate-200 dark:border-[var(--color-border)] p-8 rounded-[36px] max-w-md w-full shadow-2xl text-center">
                <div className="bg-blue-50 dark:bg-accent/10 text-blue-600 dark:text-accent w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm border border-blue-200 dark:border-transparent">
                    <BrainCircuit size={32} />
                </div>
                <h2 className="text-xl font-black uppercase mb-2 text-slate-900 dark:text-white">Вітаємо у NeuroFit</h2>
                <p className="text-slate-600 dark:text-slate-400 text-xs mb-7 leading-relaxed font-medium">
                    Система адаптивного інтерфейсу підлаштовується під ваш досвід. Ви вперше у нас?
                </p>
                <div className="flex flex-col gap-2.5">
                    <button
                        onClick={() => handleChoice(true)}
                        className="w-full py-3.5 bg-accent text-accent-text font-black uppercase text-xs rounded-xl hover:opacity-95 active:scale-95 transition-all shadow-sm border border-accent"
                    >
                        Так, потрібна допомога
                    </button>
                    <button
                        onClick={() => handleChoice(false)}
                        className="w-full py-3.5 bg-slate-100 dark:bg-[var(--color-overlay)] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 font-bold uppercase text-xs rounded-xl hover:bg-slate-200 dark:hover:bg-[var(--color-overlay-hover)] transition-all"
                    >
                        Ні, я вже знаю інтерфейс
                    </button>
                </div>
            </div>
        </div>
    );
};

const App = () => {
    useTelemetry();
    useMBRLAgent();
    const { finishSession, sessionToken } = useSession();

    const dispatch = useDispatch();
    const uiMode = useSelector(state => state.runtime.uiMode);
    const currentPage = useSelector(state => state.runtime.currentPage || 'workout');
    const sessions = useSelector(state => state.app.sessions || []);
    const { currentStatus } = useAdaptiveUI();
    const theme = useSelector(state => state.theme?.theme || 'dark');

    const handlePageChange = (page) => {
        const prevPage = currentPage;
        dispatch(setCurrentPage(page));
        dispatch(logInteraction({ type: 'page_switch', from: prevPage, to: page }));
        telemetryApi.postEvent({
            timestamp: Date.now(),
            eventType: 'page_switch',
            uiModeAtTime: uiMode,
            themeAtTime: theme,
            metadata: { from: prevPage, to: page }
        });
    };

    return (
        <div className="min-h-screen bg-[#EEF2F6] dark:bg-[var(--color-bg)] text-slate-900 dark:text-text-primary font-sans pb-20 relative overflow-x-hidden theme-transition">
            <ThemeSync />
            <WelcomeModal />
            <HintNotification />
            <HeatmapOverlay />

            <header className="container mx-auto px-6 pt-6 pb-4 flex flex-col md:flex-row justify-between items-center gap-6 relative z-20">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-accent rounded-xl text-accent-text shadow-sm border border-accent">
                        <BrainCircuit size={22} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black uppercase tracking-tight text-slate-950 dark:text-white">NeuroFit</h1>
                    </div>
                </div>

                <div className="flex p-1 bg-white dark:bg-[var(--color-card)] rounded-2xl border-2 border-slate-300 dark:border-[var(--color-border)] shadow-sm">
                    <button
                        onClick={() => handlePageChange('workout')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${
                            currentPage === 'workout'
                                ? 'bg-accent text-accent-text shadow-sm border border-accent'
                                : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                    >
                        <Dumbbell size={14} /> Тренування
                    </button>

                    <button
                        onClick={() => handlePageChange('history')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase transition-all relative ${
                            currentPage === 'history'
                                ? 'bg-accent text-accent-text shadow-sm border border-accent'
                                : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                    >
                        <BarChart3 size={14} /> Історія та статистика
                        {sessions.length > 0 && (
                            <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                                currentPage === 'history'
                                    ? 'bg-black/20 text-white dark:bg-black/40'
                                    : 'bg-accent text-accent-text'
                            }`}>
                                {sessions.length}
                            </span>
                        )}
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative flex flex-col gap-1 bg-white dark:bg-[var(--color-card)] p-1.5 rounded-2xl border-2 border-slate-300 dark:border-[var(--color-border)] shadow-sm backdrop-blur-md">
                        <div className="flex items-center justify-between px-2">
                            <span className="text-[7.5px] text-slate-600 dark:text-slate-400 font-extrabold uppercase tracking-widest whitespace-nowrap">Конфігурація</span>
                        </div>
                        <div className="flex gap-1">
                            {Object.values(UI_MODES).map((mode) => (
                                <button
                                    key={mode}
                                    id={`ui-mode-${mode}`}
                                    onClick={() => {
                                        const prevMode = uiMode;
                                        dispatch(setUiMode(mode));
                                        dispatch(logInteraction({ type: 'mode_switch', from: prevMode, to: mode }));
                                        telemetryApi.postAdaptation({
                                            timestamp: Date.now(),
                                            fromMode: prevMode,
                                            toMode: mode,
                                            trigger: 'manual',
                                            themeAtTime: theme
                                        });
                                    }}
                                    className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase transition-all ${
                                        uiMode === mode
                                            ? 'bg-accent text-accent-text shadow-sm border border-accent'
                                            : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[var(--color-overlay)]'
                                    }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>

                        <div className="absolute min-w-[145px] -bottom-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-white dark:bg-[var(--color-card)] border-2 border-slate-300 dark:border-[var(--color-border)] rounded-full flex items-center gap-1.5 z-30 shadow-md">
                            <div className={`w-1.5 h-1.5 rounded-full ${currentStatus?.color || 'bg-accent'}`} />
                            <span className="text-[6.5px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">
                                {currentStatus?.label || 'System Status: Stable'}
                            </span>
                        </div>
                    </div>

                    <ThemeSwitcher />

                    {sessionToken && (
                        <button
                            onClick={async () => {
                                if (window.confirm('Ви впевнені, що хочете завершити сесію тестування?')) {
                                    await finishSession();

                                    persistor.pause();
                                    await persistor.purge();

                                    localStorage.clear();
                                    sessionStorage.clear();

                                    window.location.href = '/';
                                }
                            }}
                            className="group flex items-center justify-center bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all p-2.5 rounded-xl border-2 border-red-200 dark:border-red-500/30 shadow-sm active:scale-95"
                            title="Завершити тестування"
                        >
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </header>

            <main className="container mx-auto px-4 py-6 max-w-[1400px] relative z-10">
                {currentPage === 'workout' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                        <MuscleMap />
                        <RoutineBuilder />
                        <div className="relative">
                            <AdaptiveWorkoutForm />
                        </div>
                    </div>
                ) : (
                    <WorkoutHistory />
                )}
            </main>

            <div className="fixed top-[-10%] right-[-5%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="fixed bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        </div>
    );
};

export default App;
