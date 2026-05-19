import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, Plus, Play, Info, Sparkles } from 'lucide-react';
import useStore from '../store/useStore';
import useRuntimeStore from '../store/useRuntimeStore';
import { useAdaptiveUI, useExercisePriority } from '../hooks/useAdaptiveUI';

const RoutineItem = React.memo(({ exercise, index, isOverlay, isActive, attributes, listeners, onActivate, onRemove }) => {
  return (
    <div
      className={`flex items-center gap-3 p-3.5 mb-2.5 ml-0.5 mt-0.5 rounded-2xl border-2 transition-all ${
        isActive
          ? 'bg-blue-50 dark:bg-accent/15 border-blue-500 dark:border-accent/60 ring-2 ring-blue-500/20 dark:ring-accent/20 scale-[1.01] shadow-md'
          : isOverlay
          ? 'bg-white dark:bg-accent/20 border-accent shadow-2xl scale-[1.03] z-[500] cursor-grabbing backdrop-blur-md'
          : 'bg-white dark:bg-white/5 border-slate-300 dark:border-white/10 shadow-sm hover:border-slate-400'
      }`}
      style={isOverlay ? { width: 'var(--drag-item-width)' } : {}}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <GripVertical size={16} />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[11px] font-black text-slate-950 dark:text-white truncate uppercase tracking-tight">
            {exercise.name}
          </p>
          {isActive && <div className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" />}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[8px] text-blue-900 dark:text-accent font-black uppercase bg-blue-100 dark:bg-accent/15 px-1.5 py-0.5 rounded border border-blue-300 dark:border-accent/20">
            {exercise.presets?.['СЕРЕДНЬО']?.weight || 0} кг × {exercise.presets?.['СЕРЕДНЬО']?.reps || 0}
          </span>
          <div className="flex gap-1">
            {exercise.muscles.slice(0, 1).map(m => (
              <span key={m} className="text-[8px] text-slate-700 dark:text-slate-300 font-extrabold uppercase bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded border border-slate-300 dark:border-transparent whitespace-nowrap">{m}</span>
            ))}
          </div>
        </div>
      </div>

      {!isOverlay && (
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={onActivate}
            className={`p-2.5 rounded-xl transition-all border-2 ${
              isActive
                ? 'bg-accent text-accent-text border-accent shadow-sm'
                : 'bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white hover:bg-accent hover:text-accent-text hover:border-accent border-slate-300 dark:border-white/5'
            }`}
          >
            <Play size={13} fill="currentColor" />
          </button>
          <button
            onClick={onRemove}
            className="p-2.5 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 rounded-xl hover:bg-red-600 hover:text-white border-2 border-red-200 dark:border-transparent transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
});

const SortableItem = ({ exercise, index }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: exercise.routineId });

  const { routine, setRoutine, removeFromRoutine, setActiveRoutineId, activeRoutineId } = useStore();
  const isActive = activeRoutineId === exercise.routineId;

  const handleActivate = (e) => {
    e.stopPropagation();
    const currentIndex = routine.findIndex(ex => ex.routineId === exercise.routineId);
    if (currentIndex > 0) {
      const newRoutine = [routine[currentIndex], ...routine.filter((_, i) => i !== currentIndex)];
      setRoutine(newRoutine);
    }
    setActiveRoutineId(exercise.routineId);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    removeFromRoutine(exercise.routineId);
  };

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} id={exercise.routineId}>
      <RoutineItem
        exercise={exercise}
        index={index}
        isActive={isActive}
        attributes={attributes}
        listeners={listeners}
        onActivate={handleActivate}
        onRemove={handleRemove}
      />
    </div>
  );
};

const RoutineBuilder = () => {
  const { routine, exercises, addToRoutine, setRoutine, clearRoutine, selectedMuscles, activeRoutineId } = useStore();
  const { adaptationConfig } = useRuntimeStore();
  const { isStandard, cognitiveLoad } = useAdaptiveUI();
  const { isHighlighted: isCatalogHighlighted } = useAdaptiveUI('exercise-select');
  const { isHighlighted: isListHighlighted } = useAdaptiveUI('routine-list');
  const [activeId, setActiveId] = useState(null);

  const isSortEnabled = adaptationConfig?.sort ?? true;
  const isHighlightEnabled = adaptationConfig?.highlight ?? true;

  const filteredCatalog = useMemo(() => {
    if (selectedMuscles.length === 0) return [];
    return exercises.filter(ex => ex.muscles.some(m => selectedMuscles.includes(m)));
  }, [selectedMuscles, exercises]);

  const prioritizedCatalog = useExercisePriority(filteredCatalog, routine, isSortEnabled);

  const exerciseCounts = useMemo(() => {
    return routine.reduce((acc, ex) => {
      acc[ex.id] = (acc[ex.id] || 0) + 1;
      return acc;
    }, {});
  }, [routine]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event) => {
    const element = document.getElementById(event.active.id);
    if (element) {
      const width = element.offsetWidth;
      document.documentElement.style.setProperty('--drag-item-width', `${width}px`);
    }
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = routine.findIndex((ex) => ex.routineId === active.id);
      const newIndex = routine.findIndex((ex) => ex.routineId === over.id);

      const newOrder = arrayMove(routine, oldIndex, newIndex);
      setRoutine(newOrder);
    }
    setActiveId(null);
  };

  const activeExercise = useMemo(() =>
    routine.find(ex => ex.routineId === activeId),
  [routine, activeId]);

  const dropAnimationConfig = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.3',
        },
      },
    }),
  };

  return (
    <div
      className="w-full h-full bg-white dark:bg-[var(--color-card)] border-2 border-slate-300 dark:border-[var(--color-border)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8 backdrop-blur-3xl shadow-card flex flex-col min-h-[450px] relative transition-all duration-500"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-widest">Комплекс вправ</h2>
            {isListHighlighted && isHighlightEnabled && (
              <span className="flex items-center gap-1 text-[8px] font-black uppercase bg-accent text-accent-text px-2 py-0.5 rounded-md shadow-sm">
                <Sparkles size={10} /> Крок 3
              </span>
            )}
          </div>
          <p className="text-[10.5px] text-slate-600 dark:text-slate-400 font-extrabold uppercase tracking-wide mt-0.5">Створіть свій план тренування</p>
        </div>
        {routine.length > 0 && (
          <button
            onClick={clearRoutine}
            className="text-[10px] font-black text-red-600 dark:text-red-400 uppercase hover:underline transition-all"
          >
            Очистити
          </button>
        )}
      </div>

      <div className={`flex-1 overflow-y-auto mb-8 custom-scrollbar pr-2 min-h-[150px] max-h-[690px] transition-all duration-500 rounded-[22px] bg-slate-100/70 dark:bg-transparent p-2 border-2 border-slate-200 dark:border-transparent ${
        isListHighlighted && isHighlightEnabled ? 'bg-accent/10 ring-2 ring-accent/40 border-accent shadow-md' : ''
      }`}>
        {routine.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-slate-300 dark:border-white/10 rounded-[28px]">
            <Plus size={26} className="text-slate-400 mb-2" />
            <p className="text-[10.5px] font-extrabold text-slate-600 dark:text-slate-400 uppercase text-center px-6 leading-relaxed">Оберіть м'язи на мапі та додайте вправи до плану</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveId(null)}
          >
            <SortableContext
              items={routine.map(ex => ex.routineId)}
              strategy={verticalListSortingStrategy}
            >
              {routine.map((exercise, idx) => (
                <SortableItem key={exercise.routineId} exercise={exercise} index={idx} />
              ))}
            </SortableContext>

            {createPortal(
              <DragOverlay dropAnimation={dropAnimationConfig}>
                {activeId && activeExercise ? (
                  <RoutineItem
                    exercise={activeExercise}
                    isOverlay
                    isActive={activeRoutineId === activeExercise.routineId}
                  />
                ) : null}
              </DragOverlay>,
              document.body
            )}
          </DndContext>
        )}
      </div>

      <div className="space-y-5">
        <div className="h-px bg-slate-300 dark:bg-white/10 w-full" />
        {selectedMuscles.length === 0 ? (
          <div className="p-5 bg-slate-100 dark:bg-[var(--color-overlay)] border-2 border-dashed border-slate-300 dark:border-white/10 rounded-2xl text-center">
            <p className="text-[10.5px] font-black text-slate-700 dark:text-slate-300 uppercase leading-relaxed">Активуйте зони на мапі зліва,<br/>щоб побачити доступні вправи</p>
          </div>
        ) : (
          <div className={`grid grid-cols-2 gap-2.5 max-h-56 overflow-y-auto p-1.5 pr-2.5 custom-scrollbar transition-all duration-500 rounded-2xl ${
            isCatalogHighlighted && isHighlightEnabled ? 'bg-accent/10 ring-2 ring-accent/40 border-2 border-accent shadow-md p-2' : ''
          }`}>
            {prioritizedCatalog.map(ex => {
              const count = exerciseCounts[ex.id] || 0;
              const isRecommended = isStandard &&
                isSortEnabled &&
                cognitiveLoad > 0.4 &&
                ex.isTopTier;

              return (
                <button
                  key={ex.id}
                  onClick={() => {
                    addToRoutine(ex);
                  }}
                  style={{
                    transform: isRecommended ? 'translateX(6px)' : 'none',
                    transition: 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'
                  }}
                  className={`flex items-center gap-2.5 p-2 border-2 rounded-xl group transition-all text-left relative overflow-visible ${
                    count > 0
                      ? 'bg-blue-50 dark:bg-accent/15 border-blue-500 dark:border-accent/50 shadow-sm'
                      : isRecommended
                      ? 'bg-blue-50/80 dark:bg-accent/10 border-blue-500 dark:border-accent/40 shadow-sm'
                      : 'bg-white dark:bg-[var(--color-overlay)] border-slate-300 dark:border-[var(--color-border)] hover:border-blue-500 hover:shadow-sm'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg transition-all shrink-0 border ${
                    count > 0
                      ? 'bg-accent text-accent-text border-accent shadow-sm'
                      : isRecommended
                      ? 'bg-accent text-accent-text border-accent shadow-sm'
                      : 'bg-slate-100 dark:bg-[var(--color-card)] text-slate-800 dark:text-white group-hover:bg-accent group-hover:text-accent-text group-hover:border-accent border-slate-300 dark:border-white/5'
                  }`}>
                    <Plus size={13} strokeWidth={2.5} />
                  </div>
                  <span className="text-[10px] font-black text-slate-950 dark:text-white uppercase truncate flex-1 leading-tight tracking-tight">{ex.name}</span>
                  {(count > 0 || isRecommended) && (
                    <span className="absolute -top-2.5 -right-1 px-1.5 py-0.5 text-accent-text bg-accent text-[8px] font-black rounded-md shadow-sm z-20 border border-black/10">
                      {count > 0 ? count : 'TOP'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex items-center gap-2.5 px-1">
          <div className="p-1.5 bg-blue-100 dark:bg-accent/15 rounded-lg text-blue-700 dark:text-accent border border-blue-300 dark:border-transparent">
            <Info size={13} />
          </div>
          <p className="text-[9px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Затисніть іконку зліва для зміни порядку вправ</p>
        </div>
      </div>
    </div>
  );
};

export default RoutineBuilder;
