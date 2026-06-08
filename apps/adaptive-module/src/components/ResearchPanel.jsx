import React from 'react';
import useStore from '../store/useStore';
import useRuntimeStore from '../store/useRuntimeStore';
import { Cpu, Terminal, Database, Eye, Sparkles, Zap } from 'lucide-react';

const ResearchPanel = () => {
  const { 
    currentUser = 'користувач', 
    isHeatmapVisible = false, 
    toggleHeatmap = () => {},
    exportData = () => {},
    isObserverOpen,
    toggleObserver,
    sessions = []
  } = useStore();

  const { telemetry, worldModel, uiMode } = useRuntimeStore();

  const handleToggleHeatmap = () => {
    toggleHeatmap();
    if (!isHeatmapVisible && isObserverOpen) {
      toggleObserver();
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto mb-12 bg-black/40 border border-fitbod-accent/20 rounded-3xl p-6 backdrop-blur-xl">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Cpu className="text-fitbod-accent" size={20} />
          <h2 className="text-white font-black uppercase text-xs tracking-[0.2em]">Моніторинг MBRL</h2>
        </div>
        <div className="text-[10px] text-fitbod-muted font-mono">{currentUser}</div>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-8">
        <div className="space-y-3">
          <div className="text-[10px] text-fitbod-muted font-black uppercase tracking-widest">Вектор стану (S)</div>
          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Затримка (H):</span>
              <span className="text-white">{telemetry.hesitationTime || 0}мс</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Кліків:</span>
              <span className="text-white">{telemetry.totalClicks || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ефективність:</span>
              <span className="text-white">{((telemetry.pathEfficiency || 0) * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Помилки (ERR):</span>
              <span className="text-red-400 font-bold">{telemetry.errorRate?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-[10px] text-fitbod-muted font-black uppercase tracking-widest">Метрики моделі (T, R)</div>
          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Винагорода R:</span>
              <span className="text-fitbod-accent">{(telemetry.currentReward || 0).toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">P(успіху):</span>
              <span className="text-cyan-400">{(worldModel.predictedSuccess || 0.5).toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Режим:</span>
              <span className="text-purple-400 font-bold">{uiMode}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="mb-8">
        <h3 className="text-[10px] text-fitbod-accent font-black uppercase tracking-widest mb-4">Журнал сесії ({sessions.length})</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
          {sessions.map((session) => (
            <div key={session.id} className="bg-white/5 border border-white/5 p-3 rounded-2xl flex items-center justify-between group hover:border-fitbod-accent/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-fitbod-accent/10 rounded-xl text-fitbod-accent">
                  {session.mode === 'ASSISTED' || session.mode === 'ПІДТРИМКА' ? <Sparkles size={14} /> : <Zap size={14} />}
                </div>
                <div>
                  <p className="text-[9px] font-black text-white uppercase">{session.exercise}</p>
                  <p className="text-[7px] text-fitbod-muted uppercase font-bold">{new Date(session.id).toLocaleTimeString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-white">{session.weight} кг × {session.reps}</p>
                <p className="text-[7px] text-fitbod-accent font-bold uppercase tracking-tighter">
                  {(() => {
                    const mins = Math.floor(session.duration / 60);
                    const secs = session.duration % 60;
                    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
                  })()}
                </p>
              </div>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="py-8 text-center border border-dashed border-white/10 rounded-2xl">
              <p className="text-[8px] font-bold text-fitbod-muted uppercase">Записи відсутні</p>
            </div>
          )}
        </div>
      </section>

      <div className="flex gap-3">
        <button 
          onClick={handleToggleHeatmap}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl border transition-all ${
            isHeatmapVisible ? 'bg-fitbod-accent text-black border-fitbod-accent' : 'bg-white/5 text-white border-white/10'
          }`}
        >
          <Eye size={14} /> {isHeatmapVisible ? 'Сховати мапу' : 'Теплова мапа'}
        </button>
        <button 
          onClick={exportData}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/10 transition-all"
        >
          <Database size={14} /> Експорт JSON
        </button>
      </div>
    </div>
  );
};

export default ResearchPanel;
