import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Dumbbell,
  Flame,
  Clock,
  TrendingUp,
  Sparkles,
  Calendar,
  Search,
  Trash2,
  ArrowLeft,
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';
import { setCurrentPage, UI_MODES } from '../store/runtimeSlice';
import useStore from '../store/useStore';
import * as telemetryApi from '../api/telemetryApi';

const formatDuration = (totalSeconds) => {
  if (!totalSeconds || totalSeconds <= 0) return '0с';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}г ${minutes}хв`;
  if (minutes > 0) return `${minutes}хв ${seconds}с`;
  return `${seconds}с`;
};

const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'Нещодавно';
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const WorkoutHistory = () => {
  const dispatch = useDispatch();
  const sessions = useSelector(state => state.app.sessions || []);
  const theme = useSelector(state => state.theme?.theme || 'dark');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExerciseFilter, setSelectedExerciseFilter] = useState('ALL');

  const stats = useMemo(() => {
    if (!sessions || sessions.length === 0) {
      return {
        totalSets: 0,
        totalTonnage: 0,
        totalDuration: 0,
        avgWeight: 0,
        avgReps: 0,
        uniqueExercises: 0,
        modeDistribution: { [UI_MODES.STANDARD]: 0, [UI_MODES.ASSISTED]: 0, [UI_MODES.STATIC]: 0 }
      };
    }

    const totalSets = sessions.length;
    let totalTonnage = 0;
    let totalDuration = 0;
    let totalWeight = 0;
    let totalReps = 0;
    const uniqueExercisesSet = new Set();
    const modeDistribution = { [UI_MODES.STANDARD]: 0, [UI_MODES.ASSISTED]: 0, [UI_MODES.STATIC]: 0 };

    sessions.forEach(s => {
      const weight = Number(s.weight) || 0;
      const reps = Number(s.reps) || 0;
      const duration = Number(s.duration) || 0;
      const mode = s.mode || UI_MODES.STANDARD;

      totalTonnage += weight * reps;
      totalDuration += duration;
      totalWeight += weight;
      totalReps += reps;
      if (s.exercise) uniqueExercisesSet.add(s.exercise);
      if (modeDistribution[mode] !== undefined) {
        modeDistribution[mode] += 1;
      }
    });

    return {
      totalSets,
      totalTonnage,
      totalDuration,
      avgWeight: Math.round(totalWeight / totalSets),
      avgReps: Math.round(totalReps / totalSets),
      uniqueExercises: uniqueExercisesSet.size,
      modeDistribution
    };
  }, [sessions]);

  const uniqueExerciseList = useMemo(() => {
    const list = Array.from(new Set(sessions.map(s => s.exercise).filter(Boolean)));
    return list;
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return [...sessions]
      .reverse()
      .filter(s => {
        const matchesSearch = !searchTerm || s.exercise?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = selectedExerciseFilter === 'ALL' || s.exercise === selectedExerciseFilter;
        return matchesSearch && matchesFilter;
      });
  }, [sessions, searchTerm, selectedExerciseFilter]);

  const handleNavigateToWorkout = () => {
    dispatch(setCurrentPage('workout'));
    telemetryApi.postEvent({
      timestamp: Date.now(),
      eventType: 'page_switch',
      uiModeAtTime: UI_MODES.STANDARD,
      themeAtTime: theme,
      metadata: { from: 'history', to: 'workout' }
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[var(--color-card)] p-6 rounded-[32px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card">
        <div className="flex items-center gap-4">
          <button
            onClick={handleNavigateToWorkout}
            className="flex items-center justify-center p-3 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white hover:bg-accent hover:text-accent-text border-2 border-slate-300 dark:border-white/5 transition-all shadow-sm active:scale-95 group"
            title="Повернутися до тренування"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-950 dark:text-white uppercase tracking-tight">Журнал та статистика</h2>
              <span className="bg-accent text-accent-text text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-sm">
                {stats.totalSets} підходів
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wide mt-0.5">
              Історія виконаних вправ та аналітика прогресу
            </p>
          </div>
        </div>

        <button
          onClick={handleNavigateToWorkout}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-accent text-accent-text font-black uppercase text-xs tracking-wider shadow-md hover:opacity-95 active:scale-95 transition-all border-2 border-accent"
        >
          <Dumbbell size={16} /> Продовжити тренування
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-[var(--color-card)] p-6 rounded-[28px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-black uppercase tracking-wider">Підходи</span>
            <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-accent/15 text-blue-700 dark:text-accent border border-blue-300 dark:border-transparent">
              <Dumbbell size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-950 dark:text-white tabular-nums">
              {stats.totalSets}
            </div>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1">
              У {stats.uniqueExercises} різних вправах
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[var(--color-card)] p-6 rounded-[28px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-black uppercase tracking-wider">Об'єм навантаження</span>
            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-transparent">
              <Flame size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-950 dark:text-white tabular-nums">
              {stats.totalTonnage > 1000 ? `${(stats.totalTonnage / 1000).toFixed(1)} т` : `${stats.totalTonnage} кг`}
            </div>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1">
              Сумарна вага підходів
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[var(--color-card)] p-6 rounded-[28px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-black uppercase tracking-wider">Час підходів</span>
            <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-transparent">
              <Clock size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-950 dark:text-white tabular-nums">
              {formatDuration(stats.totalDuration)}
            </div>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1">
              Активний таймер виконання
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[var(--color-card)] p-6 rounded-[28px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-black uppercase tracking-wider">Сер. навантаження</span>
            <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-transparent">
              <TrendingUp size={18} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-950 dark:text-white tabular-nums">
              {stats.avgWeight} <span className="text-base font-bold text-slate-500">кг</span> × {stats.avgReps}
            </div>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase mt-1">
              Середні показники підходу
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[var(--color-card)] p-6 rounded-[32px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <Layers size={16} className="text-accent" />
          <h3 className="text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider">
            Розподіл підходів за конфігураціями інтерфейсу
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Object.entries(stats.modeDistribution).map(([mode, count]) => {
            const percentage = stats.totalSets > 0 ? Math.round((count / stats.totalSets) * 100) : 0;
            return (
              <div key={mode} className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-300 dark:border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase">{mode}</p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold mt-0.5">{count} підходів ({percentage}%)</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-[var(--color-card)] border border-slate-300 dark:border-white/10 flex items-center justify-center text-xs font-black text-slate-950 dark:text-white shadow-sm">
                  {percentage}%
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-[var(--color-card)] p-6 sm:p-8 rounded-[36px] border-2 border-slate-300 dark:border-[var(--color-border)] shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-950 dark:text-white uppercase tracking-tight">Історія виконаних підходів</h3>
            <p className="text-[10.5px] text-slate-600 dark:text-slate-400 font-bold uppercase mt-0.5">Хронологічний список записів</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Пошук вправи..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 dark:bg-[var(--color-overlay)] border-2 border-slate-300 dark:border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs font-bold text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:border-accent transition-all w-44 sm:w-56"
              />
            </div>

            {uniqueExerciseList.length > 0 && (
              <select
                value={selectedExerciseFilter}
                onChange={(e) => setSelectedExerciseFilter(e.target.value)}
                className="bg-slate-50 dark:bg-[var(--color-overlay)] border-2 border-slate-300 dark:border-white/10 rounded-xl py-2 px-3 text-xs font-bold text-slate-950 dark:text-white focus:outline-none focus:border-accent transition-all cursor-pointer"
              >
                <option value="ALL">Всі вправи</option>
                {uniqueExerciseList.map(ex => (
                  <option key={ex} value={ex}>{ex}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 border-2 border-dashed border-slate-300 dark:border-white/10 rounded-[28px] text-center">
            <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl text-slate-400 mb-4 border border-slate-200 dark:border-transparent">
              <Dumbbell size={32} />
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase mb-1">
              {searchTerm || selectedExerciseFilter !== 'ALL' ? 'Нічого не знайдено' : 'Журнал тренувань порожній'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-6 font-medium">
              {searchTerm || selectedExerciseFilter !== 'ALL'
                ? 'Спробуйте змінити пошуковий запит або скинути фільтр вправ.'
                : 'Виконайте свій перший підхід у формі тренування та натисніть «Завершити підхід» для запису в історію.'}
            </p>
            <button
              onClick={handleNavigateToWorkout}
              className="px-6 py-3 bg-accent text-accent-text rounded-xl font-black uppercase text-xs tracking-wider shadow-sm hover:opacity-95 active:scale-95 transition-all border-2 border-accent"
            >
              Перейти до тренування
            </button>
          </div>
        ) : (
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredSessions.map((session, index) => {
              const tonnage = (Number(session.weight) || 0) * (Number(session.reps) || 0);
              return (
                <div
                  key={session.id || index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-white/5 border-2 border-slate-200/90 dark:border-white/10 rounded-2xl hover:border-slate-300 dark:hover:border-white/20 transition-all gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-accent text-accent-text flex items-center justify-center font-black text-sm shrink-0 shadow-sm border border-accent">
                      #{filteredSessions.length - index}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-tight">
                        {session.exercise || 'Вправа без назви'}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">
                        <span>{formatTimestamp(session.id)}</span>
                        <span>•</span>
                        <span className="text-accent font-black">{session.mode || UI_MODES.STANDARD}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-6 justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 dark:border-white/5">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-black text-slate-950 dark:text-white">
                        {session.weight || 0} кг × {session.reps || 0} повт.
                      </p>
                      <p className="text-[9px] text-slate-500 font-bold uppercase">
                        Об'єм: {tonnage} кг
                      </p>
                    </div>

                    <div className="px-3 py-1.5 rounded-xl bg-slate-200/80 dark:bg-white/10 text-slate-800 dark:text-slate-200 text-[10px] font-black border border-slate-300 dark:border-white/5 whitespace-nowrap">
                      ⏱ {formatDuration(session.duration)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkoutHistory;
