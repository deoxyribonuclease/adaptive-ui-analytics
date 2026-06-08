import React from 'react';
import useStore from '../store/useStore';
import { BarChart2, Activity, MousePointer, Clock } from 'lucide-react';
import { calculateUsabilityScore } from '../utils/adaptabilityEngine';

const AnalyticsDashboard = () => {
  const state = useStore();
  
 
  const { 
    sessions = [], 
    telemetry = { totalClicks: 0, errorRate: 0, pathEfficiency: 1 } 
  } = state || {};

  const usabilityScore = calculateUsabilityScore(sessions, telemetry);

  return (
    <div className="w-full max-w-md mx-auto mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-[10px] font-black text-fitbod-muted uppercase tracking-[0.2em]">Оцінка зручності (UX)</h3>
        <div className="text-[10px] font-black text-fitbod-accent">НАУКОВІ ДАНІ</div>
      </div>
      
      <div className="bg-fitbod-card rounded-3xl p-6 border border-fitbod-accent/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Activity size={80} strokeWidth={1} className="text-fitbod-accent" />
        </div>
        <div className="relative z-10">
          <div className="text-[10px] font-bold text-fitbod-muted uppercase mb-1">Індекс юзабіліті</div>
          <div className="text-5xl font-black text-fitbod-accent mb-2">{usabilityScore}<span className="text-xl">/100</span></div>
          <div className="text-[10px] text-fitbod-muted font-medium uppercase tracking-tighter">
            Згідно ISO 9241-11: Ефективність та задоволеність
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-fitbod-card rounded-3xl p-5 border border-white/5">
          <div className="flex items-center gap-2 mb-2 text-fitbod-muted">
            <MousePointer size={14} />
            <span className="text-[9px] font-black uppercase">Взаємодії</span>
          </div>
          <div className="text-xl font-black text-white">{telemetry.totalClicks || 0} <span className="text-[10px] text-fitbod-muted uppercase">Кліків</span></div>
        </div>

        <div className="bg-fitbod-card rounded-3xl p-5 border border-white/5">
          <div className="flex items-center gap-2 mb-2 text-fitbod-muted">
            <Clock size={14} />
            <span className="text-[9px] font-black uppercase">Сер. час</span>
          </div>
          <div className="text-xl font-black text-white">
            {sessions.length > 0 
              ? (sessions.reduce((acc, s) => acc + (s.taskCompletionTime || 0), 0) / sessions.length).toFixed(1) 
              : '0.0'}с
          </div>
        </div>
      </div>

      <div className="bg-fitbod-card rounded-3xl p-6 border border-white/5">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <BarChart2 size={16} className="text-fitbod-accent" />
            <span className="text-xs font-black text-white uppercase tracking-wider">Лог поведінки</span>
          </div>
          <span className="text-[10px] text-fitbod-muted font-bold uppercase">{sessions.length} Сесій</span>
        </div>

        <div className="space-y-2">
          {(sessions || []).slice(-2).reverse().map((s, i) => (
            <div key={i} className="flex justify-between items-center p-3 bg-fitbod-secondary/30 rounded-2xl border border-white/5">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-white uppercase">{s.exercise || 'Вправа'}</span>
                <span className="text-[8px] text-fitbod-muted uppercase">Режим: {s.mode}</span>
              </div>
              <div className="text-right">
                <div className="text-xs font-black text-fitbod-accent">{(s.taskCompletionTime || 0).toFixed(1)}с</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
