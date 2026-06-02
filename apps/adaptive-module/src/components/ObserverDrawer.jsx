import React from 'react';
import useStore from '../store/useStore';
import useRuntimeStore from '../store/useRuntimeStore';
import { X, Activity, Target, MousePointer2, AlertCircle, Map, Download, CheckCircle2, Zap, Smile, Sliders } from 'lucide-react';
import axios from 'axios';

const MetricCard = ({ icon: Icon, label, value, subValue, color }) => (
  <div className="bg-[var(--color-card)] border border-[var(--color-border)] p-4 rounded-3xl shadow-sm">
    <div className="flex items-center gap-3 mb-2">
      <div className={`p-2 rounded-xl ${color} bg-opacity-20`}>
        <Icon size={16} className={color.replace('bg-', 'text-')} />
      </div>
      <span className="text-[10px] text-text-muted font-black uppercase tracking-widest">{label}</span>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-black text-text-primary leading-none">{value || 0}</span>
      <span className="text-[10px] text-text-muted font-bold">{subValue}</span>
    </div>
  </div>
);

const ObserverDrawer = () => {
  const { isObserverOpen, toggleObserver, isHeatmapVisible, toggleHeatmap, exportData } = useStore();
  const { telemetry, focusHierarchy, adaptationConfig, setAdaptationConfig } = useRuntimeStore();

  const {
    hesitationTime = 0,
    pathEfficiency = 1,
    currentReward = 1,
    uxScore = 0,
    effectiveness = 0,
    efficiency = 0,
    satisfaction = 0,
  } = telemetry || {};

  const handleToggleAdaptation = async (key, val) => {
    const updated = { [key]: val };
    setAdaptationConfig(updated);
    try {
      await axios.post('http://localhost:3001/api/research/adaptation-config', updated);
    } catch (e) {
    }
  };

  return (
    <div className={`fixed inset-y-0 right-0 w-full max-w-md bg-[var(--color-bg)] border-l border-[var(--color-border)] z-[300] shadow-2xl transition-all duration-500 ease-in-out ${isObserverOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'} overflow-y-auto custom-scrollbar`}>
      <div className="p-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter text-text-primary">Observer Node</h2>
          </div>
          <button onClick={toggleObserver} className="p-3 bg-[var(--color-card)] hover:bg-[var(--color-overlay)] border border-[var(--color-border)] rounded-2xl transition-all">
            <X size={20} className="text-text-primary" />
          </button>
        </div>

        <div className="space-y-7">
          <section>
            <div className="flex items-center justify-between mb-4">
               <h3 className="text-[10px] text-accent font-black uppercase tracking-widest">Інтегральні показники</h3>
               <span className="text-xl font-black text-accent">{uxScore || 0}% <span className="text-[10px] text-text-muted font-bold uppercase ml-1">UX Score</span></span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[var(--color-card)] p-3 rounded-2xl border border-[var(--color-border)] text-center shadow-sm">
                <CheckCircle2 size={14} className="mx-auto mb-1 text-green-500" />
                <p className="text-[8px] text-text-muted font-black uppercase">Effect</p>
                <p className="text-xs font-black text-text-primary">{(effectiveness * 100 || 0).toFixed(0)}%</p>
              </div>
              <div className="bg-[var(--color-card)] p-3 rounded-2xl border border-[var(--color-border)] text-center shadow-sm">
                <Zap size={14} className="mx-auto mb-1 text-blue-500" />
                <p className="text-[8px] text-text-muted font-black uppercase">Effic</p>
                <p className="text-xs font-black text-text-primary">{(efficiency * 100 || 0).toFixed(0)}%</p>
              </div>
              <div className="bg-[var(--color-card)] p-3 rounded-2xl border border-[var(--color-border)] text-center shadow-sm">
                <Smile size={14} className="mx-auto mb-1 text-yellow-500" />
                <p className="text-[8px] text-text-muted font-black uppercase">Satisf</p>
                <p className="text-xs font-black text-text-primary">{(satisfaction * 100 || 0).toFixed(0)}%</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--color-card)] p-5 rounded-3xl border border-[var(--color-border)] shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] text-accent font-black uppercase tracking-widest">4 Типи адаптації</h3>
              <Sliders size={14} className="text-accent" />
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--color-overlay)] text-[9.5px] font-bold cursor-pointer hover:bg-[var(--color-overlay-hover)] transition-colors">
                <div>
                  <span className="text-text-primary">1. Focus (Затухання)</span>
                  <p className="text-[8px] text-text-muted font-medium">Приглушення другорядних зон</p>
                </div>
                <input
                  type="checkbox"
                  checked={adaptationConfig?.focus ?? true}
                  onChange={(e) => handleToggleAdaptation('focus', e.target.checked)}
                  className="w-4 h-4 accent-accent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--color-overlay)] text-[9.5px] font-bold cursor-pointer hover:bg-[var(--color-overlay-hover)] transition-colors">
                <div>
                  <span className="text-text-primary">2. Scale (Кнопки + Зум карти)</span>
                  <p className="text-[8px] text-text-muted font-medium">Масштабування UI та силуету тіла</p>
                </div>
                <input
                  type="checkbox"
                  checked={adaptationConfig?.scale ?? true}
                  onChange={(e) => handleToggleAdaptation('scale', e.target.checked)}
                  className="w-4 h-4 accent-accent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--color-overlay)] text-[9.5px] font-bold cursor-pointer hover:bg-[var(--color-overlay-hover)] transition-colors">
                <div>
                  <span className="text-text-primary">3. Підсвічення форм</span>
                  <p className="text-[8px] text-text-muted font-medium">Пульсуючі рамки фокусування</p>
                </div>
                <input
                  type="checkbox"
                  checked={adaptationConfig?.highlight ?? true}
                  onChange={(e) => handleToggleAdaptation('highlight', e.target.checked)}
                  className="w-4 h-4 accent-accent cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--color-overlay)] text-[9.5px] font-bold cursor-pointer hover:bg-[var(--color-overlay-hover)] transition-colors">
                <div>
                  <span className="text-text-primary">4. Sort (Сортування)</span>
                  <p className="text-[8px] text-text-muted font-medium">Пріоритизація та зміщення вправ</p>
                </div>
                <input
                  type="checkbox"
                  checked={adaptationConfig?.sort ?? true}
                  onChange={(e) => handleToggleAdaptation('sort', e.target.checked)}
                  className="w-4 h-4 accent-accent cursor-pointer"
                />
              </label>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] text-accent font-black uppercase tracking-widest mb-4">Детальна телеметрія</h3>
            <div className="grid grid-cols-2 gap-4">
              <MetricCard icon={MousePointer2} label="Просторова" value={(pathEfficiency * 100 || 0).toFixed(0)} subValue="PE %" color="bg-accent" />
              <MetricCard icon={Target} label="Винагорода" value={currentReward?.toFixed(2)} subValue="REW" color="bg-purple-500" />
              <MetricCard icon={Activity} label="Вагання" value={(hesitationTime / 1000 || 0).toFixed(1)} subValue="HT сек" color="bg-blue-500" />
              <MetricCard icon={AlertCircle} label="Помилки" value={telemetry?.errorRate?.toFixed(2)} subValue="ERR" color="bg-red-500" />
            </div>
          </section>

          <section className="bg-[var(--color-card)] p-4 rounded-3xl border border-[var(--color-border)] shadow-sm">
            <h3 className="text-[10px] text-accent font-black uppercase tracking-widest mb-4">Visual Hierarchy</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[8px] font-black uppercase mb-1 text-text-primary">
                  <span>Primary (Focus)</span>
                  <span>{(focusHierarchy?.primary * 100 || 0).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 bg-[var(--color-overlay)] rounded-full overflow-hidden">
                  <div className="h-full bg-accent transition-all duration-500" style={{ width: `${(focusHierarchy?.primary || 0) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[8px] font-black uppercase mb-1 text-text-primary">
                  <span>Secondary (Context)</span>
                  <span>{(focusHierarchy?.secondary * 100 || 0).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 bg-[var(--color-overlay)] rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${(focusHierarchy?.secondary || 0) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[8px] font-black uppercase mb-1 text-text-primary">
                  <span>Tertiary (Extras)</span>
                  <span>{(focusHierarchy?.tertiary * 100 || 0).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 bg-[var(--color-overlay)] rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 transition-all duration-500" style={{ width: `${(focusHierarchy?.tertiary || 0) * 100}%` }} />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] text-accent font-black uppercase tracking-widest mb-4">Керування лабою</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={toggleHeatmap}
                className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-black uppercase text-[9px] border transition-all ${
                  isHeatmapVisible
                    ? 'bg-accent text-accent-text border-accent shadow-sm'
                    : 'bg-[var(--color-card)] text-text-primary border-[var(--color-border)] hover:border-accent'
                }`}
              >
                <Map size={14} /> Heatmap
              </button>
              <button
                onClick={exportData}
                className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-[var(--color-card)] text-text-primary border border-[var(--color-border)] font-black uppercase text-[9px] hover:border-accent transition-all"
              >
                <Download size={14} /> Full Report
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ObserverDrawer;
