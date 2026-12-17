import React, { useState, useEffect, useMemo } from 'react';
import useStore from '../store/useStore';
import { useAdaptiveUI } from '../hooks/useAdaptiveUI';
import useRuntimeStore, { UI_MODES, WORKOUT_DIFFICULTY } from '../store/useRuntimeStore';
import { Play, Pause, RotateCcw, HelpCircle, X, Sparkles, CheckCircle, Dumbbell } from 'lucide-react';
import exerciseData from '../data/exercises.json';

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.ceil(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const CircularTimer = ({ duration, timeLeft, isStopwatch }) => {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = isStopwatch
    ? circumference * 0.1
    : circumference - (timeLeft / duration) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg className={`w-40 h-40 transform -rotate-90 relative z-10 ${isStopwatch ? 'animate-spin-slow' : ''}`}>
        <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="7" fill="transparent" className="text-slate-300 dark:text-white/10" />
        <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="8" fill="transparent"
          strokeDasharray={circumference}
          style={{
            strokeDashoffset: isNaN(offset) ? 0 : offset,
            transition: isStopwatch ? 'none' : 'stroke-dashoffset 1s linear'
          }}
          className="text-accent"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
        <span className="text-4xl font-black text-slate-950 dark:text-white tabular-nums tracking-tight">
          {formatTime(timeLeft)}
        </span>
        <span className="text-[10px] text-slate-600 dark:text-slate-300 font-extrabold uppercase tracking-widest mt-0.5">
          {isStopwatch ? 'час' : 'хв:сек'}
        </span>
      </div>
    </div>
  );
};

const AdaptiveWorkoutForm = () => {
  const { currentExercise, exercises, setCurrentExerciseById, logSession, selectedMuscles, isTimerActive, setIsTimerActive, removeFromRoutine, routine, activeRoutineId, setActiveRoutineId } = useStore();
  const { uiMode, workoutDifficulty, setWorkoutDifficulty, logInteraction, updateTelemetry, adaptationConfig } = useRuntimeStore();
  const { hierarchy, elasticity, isHighlighted: isExerciseHighlighted, isStatic, isAssisted, isStressed } = useAdaptiveUI('active-exercise-select');
  const { isHighlighted: isActionHighlighted } = useAdaptiveUI('action-zone');

  const isHighlightEnabled = adaptationConfig?.highlight ?? true;
  const showExerciseHighlight = isExerciseHighlighted && isHighlightEnabled;
  const showActionHighlight = isActionHighlighted && isHighlightEnabled;
  const showStressedGlow = isStressed && isHighlightEnabled;

  const availableExercises = useMemo(() => {
    if (!selectedMuscles || selectedMuscles.length === 0) {
      return [];
    }
    return exercises.filter(ex => ex.muscles && ex.muscles.some(m => selectedMuscles.includes(m)));
  }, [selectedMuscles, exercises]);

  useEffect(() => {
    if (selectedMuscles.length === 0) {
      if (currentExercise) {
        setCurrentExerciseById('');
      }
    } else {
      const matching = exercises.filter(ex => ex.muscles && ex.muscles.some(m => selectedMuscles.includes(m)));
      if (matching.length > 0) {
        if (!currentExercise || !matching.some(ex => ex.id === currentExercise.id)) {
          setCurrentExerciseById(matching[0].id);
        }
      }
    }
  }, [selectedMuscles, exercises, currentExercise, setCurrentExerciseById]);

  const isWorkoutActive = !!currentExercise;

  const [weight, setWeight] = useState(0);
  const [reps, setReps] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isStopwatch, setIsStopwatch] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [resetCountdown, setResetCountdown] = useState(0);
  const guideRef = React.useRef(null);
  const [showGuide, setShowGuide] = useState(false);
  const [gifError, setGifError] = useState(false);
  const [hasStartedSet, setHasStartedSet] = useState(false);

  const currentGifUrl = useMemo(() => {
    if (!currentExercise) return null;
    if (currentExercise.gifUrl) return currentExercise.gifUrl;
    return exerciseData.exercises.find(ex => ex.id === currentExercise.id)?.gifUrl || null;
  }, [currentExercise]);

  const currentHierarchy = hierarchy;

  const shouldPulse = !isStatic && (showActionHighlight || showStressedGlow) && isWorkoutActive && !isTimerActive && !isFinished;

  const preset = currentExercise?.presets?.[workoutDifficulty] || currentExercise?.presets?.['СЕРЕДНЬО'] || { weight: 0, reps: 0, duration: 60 };

  useEffect(() => {
    setWeight(preset.weight);
    setReps(preset.reps);
    setTimeLeft(preset.duration);
    setElapsedTime(0);
    setIsTimerActive(false);
    setIsFinished(false);
    setHasStartedSet(false);
    setResetCountdown(0);
    setGifError(false);
    guideRef.current?.close();
  }, [currentExercise?.id, workoutDifficulty, uiMode, isAssisted, preset.weight, preset.reps, preset.duration, setIsTimerActive]);

  useEffect(() => {
    let interval = null;
    if (isTimerActive) {
      interval = setInterval(() => {
        if (isStopwatch) {
          setElapsedTime(prev => prev + 1);
        } else {
          if (timeLeft > 0) setTimeLeft((p) => p - 1);
          else {
            setIsTimerActive(false);
            setIsFinished(true);
            handleAutoSave();
          }
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timeLeft, isStopwatch]);

  const handleAutoSave = () => {
    logSession({ exercise: currentExercise.name, weight, reps, duration: preset.duration, mode: uiMode });
    updateTelemetry({ lastClickTime: Date.now() });
    if (activeRoutineId) removeFromRoutine(activeRoutineId);
    setResetCountdown(3);
  };

  useEffect(() => {
    let timer = null;
    if (resetCountdown > 0) {
      timer = setInterval(() => setResetCountdown(prev => prev - 1), 1000);
    } else if (resetCountdown === 0 && isFinished) {
      setTimeLeft(preset.duration);
      setElapsedTime(0);
      setHasStartedSet(false);
      setIsFinished(false);

      if (routine.length > 0) {
        setActiveRoutineId(routine[0].routineId);
      }
    }
    return () => clearInterval(timer);
  }, [resetCountdown, isFinished, preset.duration, routine, setActiveRoutineId]);

  const canStart = currentExercise && !isFinished;
  const canSave = hasStartedSet && !isFinished;

  const handleToggleTimer = () => {
    if (!canStart) return;
    if (!hasStartedSet) setHasStartedSet(true);
    setIsTimerActive(!isTimerActive);
    updateTelemetry({ lastClickTime: Date.now() });
  };

  const handleReset = () => {
    setTimeLeft(preset.duration);
    setElapsedTime(0);
    setIsTimerActive(false);
    setHasStartedSet(false);
    setIsFinished(false);
    setResetCountdown(0);
  };

  const handleSave = () => {
    if (!canSave) return;
    logSession({
      exercise: currentExercise.name,
      weight,
      reps,
      duration: isStopwatch ? elapsedTime : preset.duration - timeLeft,
      mode: uiMode
    });
    setIsFinished(true);
    setIsTimerActive(false);

    if (activeRoutineId) {
      removeFromRoutine(activeRoutineId);
    }
    setResetCountdown(3);
  };

  return (
    <div
      className={`w-full h-full bg-white dark:bg-[var(--color-card)] border-2 border-slate-300 dark:border-[var(--color-border)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8 backdrop-blur-3xl shadow-card relative flex flex-col transition-all duration-700 min-h-[550px] ${
        showStressedGlow ? 'border-accent ring-2 ring-accent/40 shadow-[0_0_40px_var(--color-accent-glow)]' : ''
      }`}
    >

      <div
        className="mb-6 space-y-2 transition-opacity duration-700 adaptive-fade"
        style={{ opacity: currentHierarchy?.secondary !== undefined ? currentHierarchy.secondary : 1 }}
      >
        <div className="flex items-center justify-between px-1">
          <span className="text-[10.5px] text-slate-700 dark:text-slate-300 font-black uppercase tracking-wider">Інтенсивність</span>
        </div>
        <div className="flex p-1.5 bg-slate-200/90 dark:bg-[var(--color-overlay)] rounded-2xl border border-slate-300 dark:border-white/10 transition-all duration-700">
          {Object.values(WORKOUT_DIFFICULTY).map((diff) => (
            <button
              key={diff}
              onClick={() => {
                setWorkoutDifficulty(diff);
                logInteraction('difficulty_switch', { to: diff });
              }}
              disabled={(hasStartedSet || isFinished) && !isFinished}
              style={{ transform: `scale(${workoutDifficulty === diff ? elasticity : 1})` }}
              className={`flex-1 py-2.5 rounded-xl text-[9.5px] font-black uppercase transition-all ${
                workoutDifficulty === diff
                  ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-white shadow-sm border-2 border-slate-300 dark:border-transparent'
                  : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      <div
        className="flex items-center justify-between mb-5 px-1 transition-opacity duration-700 adaptive-fade"
        style={{ opacity: currentHierarchy?.tertiary !== undefined ? currentHierarchy.tertiary : 1 }}
      >
        <span className="text-[10.5px] text-slate-700 dark:text-slate-300 font-black uppercase tracking-wider">Таймер</span>
        <div
          onClick={() => {
            if (!hasStartedSet || isFinished) {
              setIsStopwatch(!isStopwatch);
              handleReset();
            }
          }}
          className={`relative w-40 h-9 bg-slate-200/90 dark:bg-[var(--color-overlay)] border-2 border-slate-300 dark:border-white/10 rounded-xl p-1 flex items-center cursor-pointer transition-all duration-300 ${
            (hasStartedSet && !isFinished) ? 'opacity-50 cursor-not-allowed' : 'hover:border-slate-400'
          }`}
        >
          <div className={`absolute h-7 w-[calc(50%-4px)] bg-white dark:bg-white/15 border border-slate-300 dark:border-transparent rounded-lg shadow-sm transition-all duration-300 ${isStopwatch ? 'left-[calc(50%+1px)]' : 'left-1'}`} />
          <div className={`relative z-10 flex-1 text-center text-[8px] font-black uppercase transition-colors ${!isStopwatch ? 'text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>Відлік</div>
          <div className={`relative z-10 flex-1 text-center text-[8px] font-black uppercase transition-colors ${isStopwatch ? 'text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>Секунди</div>
        </div>
      </div>

      <div
        className={`mb-4 flex gap-3 p-1.5 rounded-3xl transition-all duration-700 ${
          showExerciseHighlight ? 'bg-accent/10 ring-2 ring-accent/40 border-2 border-accent shadow-md scale-[1.01]' : ''
        }`}
        style={{ opacity: currentHierarchy?.primary !== undefined ? currentHierarchy.primary : 1 }}
      >
        <div className="flex-1">
          <select
            value={currentExercise?.id || ''}
            onChange={(e) => setCurrentExerciseById(e.target.value)}
            disabled={(hasStartedSet || isFinished) && !isFinished}
            className={`w-full bg-slate-50 dark:bg-[var(--color-overlay)] border-2 border-slate-300 dark:border-[var(--color-border)] rounded-2xl py-3 px-5 text-slate-950 dark:text-white font-black text-sm focus:outline-none focus:border-accent transition-all cursor-pointer disabled:opacity-50 shadow-sm ${
              showExerciseHighlight ? 'border-accent' : ''
            }`}
          >
            <option value="">
              {selectedMuscles.length === 0
                ? 'Оберіть м\'яз на мапі'
                : availableExercises.length === 0
                ? 'Немає вправ для обраних м\'язів'
                : 'Оберіть вправу'}
            </option>
            {(availableExercises.length > 0 ? availableExercises : (selectedMuscles.length === 0 ? exercises : [])).map(ex => (
              <option key={ex.id} value={ex.id} className="bg-white dark:bg-[var(--color-card)] text-slate-950 dark:text-white font-bold">
                {ex.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setGifError(false);
            setShowGuide(true);
            guideRef.current.showModal();
          }}
          disabled={!currentGifUrl}
          title="Показати техніку виконання"
          aria-label="Показати техніку виконання"
          className={`p-3.5 rounded-2xl border-2 transition-all ${
            showGuide || isAssisted ? 'bg-accent text-accent-text border-accent shadow-sm' :
            'bg-slate-50 dark:bg-[var(--color-overlay)] border-slate-300 dark:border-white/10 text-slate-800 dark:text-white hover:border-slate-400 opacity-90 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm'
          }`}
        >
          <HelpCircle size={18} />
        </button>
      </div>

      {availableExercises.length > 1 && (
        <div
          className="mb-5 flex flex-wrap gap-1.5 transition-opacity duration-700 adaptive-fade"
          style={{ opacity: currentHierarchy?.secondary !== undefined ? currentHierarchy.secondary : 1 }}
        >
          {availableExercises.map(ex => (
            <button
              key={ex.id}
              onClick={() => setCurrentExerciseById(ex.id)}
              disabled={(hasStartedSet || isFinished) && !isFinished}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-all ${
                currentExercise?.id === ex.id
                  ? 'bg-accent text-accent-text border-2 border-accent shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10 hover:border-slate-400'
              }`}
            >
              {ex.name}
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={guideRef}
        aria-label={currentExercise?.name}
        onClose={() => setShowGuide(false)}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[min(92vw,36rem)] max-h-[90dvh] overflow-auto overscroll-contain rounded-3xl border border-[var(--color-border-strong)] bg-[var(--color-card)] text-[var(--color-text-primary)] p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div>
          <header className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-5 py-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-accent">Техніка виконання</p>
              <h2 className="text-lg font-black">{currentExercise?.name}</h2>
            </div>
            <button
              type="button"
              onClick={() => guideRef.current.close()}
              aria-label="Закрити підказку"
              className="rounded-full bg-[var(--color-overlay)] p-3 hover:bg-[var(--color-overlay-hover)] focus-visible:outline-accent"
            >
              <X size={20} />
            </button>
          </header>
          <div className="flex h-[min(62dvh,30rem)] items-center justify-center p-4">
            {showGuide && (gifError ? (
              <p role="alert" className="text-center text-sm text-[var(--color-text-secondary)]">
                Не вдалося завантажити анімацію вправи. Перевірте підключення до інтернету.
              </p>
            ) : (
              <img
                src={currentGifUrl}
                alt={currentExercise?.name}
                onError={() => setGifError(true)}
                className="h-full w-full select-none object-contain dark:invert dark:hue-rotate-180 dark:mix-blend-screen"
              />
            ))}
          </div>
        </div>
      </dialog>

      <div
        className={`flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border-2 border-slate-300 dark:border-white/10 mb-6 relative overflow-hidden transition-all duration-500 ${
          shouldPulse ? 'ring-4 ring-accent/40 shadow-[0_0_35px_var(--color-accent-glow)]' : ''
        }`}
      >
        <div className="flex items-center gap-6 z-10">
          <CircularTimer duration={preset.duration} timeLeft={isStopwatch ? elapsedTime : timeLeft} isStopwatch={isStopwatch} />

          <div className="flex flex-col gap-3">
            <button
              onClick={handleToggleTimer}
              disabled={!canStart}
              style={{ transform: `scale(${canStart ? (elasticity || 1) : 1})` }}
              className={`p-4 flex items-center justify-center rounded-2xl transition-all shadow-md active:scale-95 ${
                !canStart
                  ? 'bg-slate-200 dark:bg-white/5 text-slate-400 cursor-not-allowed border-2 border-slate-300 dark:border-white/10'
                  : isTimerActive
                  ? 'bg-amber-500 text-white hover:bg-amber-600 border-2 border-amber-600'
                  : 'bg-accent text-accent-text hover:opacity-95 border-2 border-accent'
              }`}
            >
              {isTimerActive ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
            <button
              onClick={handleReset}
              disabled={!canStart}
              className="p-3 flex items-center justify-center bg-white dark:bg-[var(--color-card)] text-slate-800 dark:text-white border-2 border-slate-300 dark:border-white/10 rounded-2xl hover:border-slate-400 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-6 border-t-2 border-slate-200 dark:border-white/5">
          <div className={`p-4 bg-slate-50 dark:bg-[var(--color-overlay)] rounded-2xl border-2 border-slate-300 dark:border-[var(--color-border)] shadow-sm transition-opacity ${isTimerActive || !currentExercise || isFinished ? 'opacity-50' : ''}`}>
            <div className="flex justify-between mb-2">
              <span className="text-[10.5px] text-slate-800 dark:text-slate-300 uppercase font-black tracking-wide">Вага (кг)</span>
              <input type="number" min="0" value={weight} onChange={(e) => setWeight(Math.max(0, parseInt(e.target.value) || 0))} disabled={isTimerActive || isFinished || !currentExercise} className="bg-transparent text-right text-xl font-black text-slate-950 dark:text-white w-16 focus:outline-none" />
            </div>
            <input type="range" min="0" max="250" value={weight} onChange={(e) => setWeight(parseInt(e.target.value))} disabled={isTimerActive || isFinished || !currentExercise} className="w-full accent-accent cursor-pointer" />
          </div>

          <div className={`p-4 bg-slate-50 dark:bg-[var(--color-overlay)] rounded-2xl border-2 border-slate-300 dark:border-[var(--color-border)] shadow-sm transition-opacity ${isTimerActive || !currentExercise || isFinished ? 'opacity-50' : ''}`}>
            <div className="flex justify-between mb-2">
              <span className="text-[10.5px] text-slate-800 dark:text-slate-300 uppercase font-black tracking-wide">Повтори</span>
              <input type="number" min="1" value={reps} onChange={(e) => setReps(Math.max(1, parseInt(e.target.value) || 1))} disabled={isTimerActive || isFinished || !currentExercise} className="bg-transparent text-right text-xl font-black text-slate-950 dark:text-white w-12 focus:outline-none" />
            </div>
            <div className="flex gap-1.5">
              {[5, 8, 10, 12, 15].map(v => (
                <button
                  key={v}
                  onClick={() => setReps(v)}
                  disabled={isTimerActive || isFinished || !currentExercise}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all ${
                    parseInt(reps) === v
                      ? 'bg-accent text-accent-text shadow-sm border-2 border-accent'
                      : 'bg-white dark:bg-[var(--color-card)] text-slate-950 dark:text-white border-2 border-slate-300 dark:border-white/10 hover:border-slate-400 shadow-sm disabled:opacity-30'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-2">
        <button
          onClick={handleSave}
          disabled={!canSave && !isFinished}
          style={{ transform: `scale(${canSave ? (elasticity || 1) : 1})` }}
          className={`w-full py-4.5 rounded-2xl flex items-center justify-center gap-2 font-black uppercase text-[10.5px] tracking-widest transition-all duration-300 ${
            isFinished
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400 border-2 border-emerald-400 dark:border-emerald-500/40 shadow-sm' :
            !canSave
              ? 'bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-400 border-2 border-slate-300 dark:border-white/10 cursor-not-allowed shadow-none' :
              'bg-accent hover:opacity-95 text-accent-text shadow-md hover:shadow-lg active:scale-[0.99] border-2 border-accent cursor-pointer'
          }`}
        >
          {isFinished ? (
            <span className="flex items-center gap-1.5">
              <CheckCircle size={15} /> Записано (скидання через {resetCountdown}с)
            </span>
          ) : 'Завершити підхід'}
        </button>
      </div>
    </div>
  );
};

export default AdaptiveWorkoutForm;
