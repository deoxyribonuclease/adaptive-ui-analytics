import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import useStore from '../store/useStore';
import useRuntimeStore from '../store/useRuntimeStore';
import { RotateCcw, Activity, Trash2, Sparkles } from 'lucide-react';
import Body from 'react-muscle-highlighter';
import { useAdaptiveUI } from '../hooks/useAdaptiveUI';

const MuscleMap = () => {
  const [side, setSide] = useState('front');
  const theme = useSelector(state => state.theme?.theme || 'dark');
  const isDark = theme === 'dark';

  const { selectedMuscles, toggleMuscle, gender, setGender, clearMuscles } = useStore();
  const { adaptationConfig } = useRuntimeStore();
  const { isStandard, cognitiveLoad, isHighlighted } = useAdaptiveUI('muscle-map');

  const handleBodyPartPress = (part) => {
    toggleMuscle(part.slug);
  };

  const highlightColor = isDark ? '#CCFF00' : '#2563EB';

  const bodyData = useMemo(() => {
    return selectedMuscles.map(slug => ({
      slug,
      color: highlightColor,
    }));
  }, [selectedMuscles, highlightColor]);

  const getAdaptiveStyle = () => {
    const transition = 'transform 2.5s cubic-bezier(0.4, 0, 0.2, 1)';
    const isActive = isStandard && adaptationConfig?.scale && cognitiveLoad >= 0.35 && selectedMuscles.length === 0;
    if (!isActive) return { transform: 'scale(1)', transition };

    const zoom = 1 + Math.round(cognitiveLoad * 0.3 * 20) / 20;
    return { transform: `scale(${zoom})`, transition };
  };

  const showHighlight = isHighlighted && (adaptationConfig?.highlight ?? true);

  return (
    <div
      className={`w-full h-full bg-white dark:bg-[var(--color-card)] rounded-3xl sm:rounded-[36px] p-5 sm:p-6 xl:p-8 border-2 border-slate-300 dark:border-[var(--color-border)] transition-all duration-500 flex flex-col items-center shadow-card relative overflow-hidden ${
        showHighlight
          ? 'border-accent ring-2 ring-accent/40 shadow-[0_0_35px_var(--color-accent-glow)] scale-[1.01]'
          : ''
      }`}
    >
      {showHighlight && (
        <div className="absolute inset-0 bg-accent/5 animate-pulse pointer-events-none z-0 rounded-[36px]" />
      )}

      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
        <Activity size={120} className="text-slate-950 dark:text-white" />
      </div>

      <div className="flex flex-col w-full gap-6 mb-8 relative z-10">
         <div className="flex justify-between items-start">
           <div>
             <div className="flex items-center gap-2">
               <h3 className="text-slate-950 dark:text-white font-black uppercase text-sm tracking-tighter">Карта м'язів</h3>
               {showHighlight && (
                 <span className="flex items-center gap-1 text-[8px] font-black uppercase bg-accent text-accent-text px-2 py-0.5 rounded-md shadow-sm">
                   <Sparkles size={10} /> Крок 1
                 </span>
               )}
             </div>
             <p className="text-[10.5px] text-slate-600 dark:text-slate-400 font-extrabold uppercase tracking-wide mt-0.5">Оберіть цільові групи</p>
           </div>
           <div className="flex gap-2">
             <button
               onClick={clearMuscles}
               className={`flex items-center justify-center p-2.5 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-500 hover:bg-red-500 hover:text-white rounded-xl border-2 border-red-200 dark:border-transparent transition-all duration-300 ${selectedMuscles.length > 0 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
               title="Скинути обране"
             >
               <Trash2 size={13} strokeWidth={2.5} />
             </button>
             <button
               onClick={() => setSide(side === 'front' ? 'back' : 'front')}
               className="flex items-center gap-1.5 text-[10px] text-accent-text bg-accent hover:opacity-95 active:scale-95 transition-all px-4 py-2 rounded-xl font-black uppercase shadow-sm border-2 border-accent"
             >
                <RotateCcw size={12} strokeWidth={3} /> {side === 'front' ? 'Спина' : 'Передня частина'}
             </button>
           </div>
         </div>

         <div className="flex p-1.5 bg-slate-200/90 dark:bg-[var(--color-overlay)] rounded-2xl w-full border border-slate-300 dark:border-white/10">
            <button
              onClick={() => setGender('male')}
              className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                gender === 'male'
                  ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-white shadow-sm border-2 border-slate-300 dark:border-transparent'
                  : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Чоловік
            </button>
            <button
              onClick={() => setGender('female')}
              className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                gender === 'female'
                  ? 'bg-white dark:bg-white/15 text-slate-950 dark:text-white shadow-sm border-2 border-slate-300 dark:border-transparent'
                  : 'text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Жінка
            </button>
         </div>
      </div>

      <div className="flex-1 flex items-center justify-center w-full min-h-[300px] relative z-10">
        <div
          className="w-full h-full max-w-[280px] flex justify-center items-center"
          style={getAdaptiveStyle()}
        >
          <Body
            data={bodyData}
            side={side}
            gender={gender}
            scale={1.4}
            onBodyPartPress={handleBodyPartPress}
            defaultFill={isDark ? '#26262B' : '#E2E8F0'}
            border={isDark ? '#3F3F46' : '#CBD5E1'}
            colors={isDark ? ['#CCFF00', '#A3CC00'] : ['#2563EB', '#1D4ED8']}
          />
        </div>
      </div>
    </div>
  );
};

export default MuscleMap;
