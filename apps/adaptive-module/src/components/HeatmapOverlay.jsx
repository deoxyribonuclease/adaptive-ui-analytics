import React, { useEffect, useRef } from 'react';
import useStore from '../store/useStore';
import useRuntimeStore from '../store/useRuntimeStore';

const HeatmapOverlay = () => {
  const { isHeatmapVisible } = useStore();
  const { telemetry } = useRuntimeStore();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isHeatmapVisible || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
   
    const width = canvas.width = Math.max(document.documentElement.scrollWidth, window.innerWidth);
    const height = canvas.height = Math.max(document.documentElement.scrollHeight, window.innerHeight);

    const clicks = telemetry.clickMap || [];
    
    
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = width;
    shadowCanvas.height = height;
    const sCtx = shadowCanvas.getContext('2d');

    clicks.forEach(click => {
      const x = click.x;
      const y = click.y;
      
      const gradient = sCtx.createRadialGradient(x, y, 0, x, y, 40);
      gradient.addColorStop(0, 'rgba(0,0,0,1)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      
      sCtx.fillStyle = gradient;
      sCtx.fillRect(x - 40, y - 40, 80, 80);
    });

    const imgData = sCtx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let i = 3; i < data.length; i += 4) {
      const alpha = data[i];
      if (alpha > 0) {
        if (alpha < 64) {
          data[i-3] = 0; 
          data[i-2] = alpha * 4;
          data[i-1] = 255; 
        } else if (alpha < 128) {
          data[i-3] = 0;
          data[i-2] = 255;
          data[i-1] = 255 - (alpha - 64) * 4;
        } else if (alpha < 192) {
          data[i-3] = (alpha - 128) * 4;
          data[i-2] = 255;
          data[i-1] = 0;
        } else {
          data[i-3] = 255;
          data[i-2] = 255 - (alpha - 192) * 4;
          data[i-1] = 0;
        }
        data[i] = alpha * 0.8; 
      }
    }

    ctx.putImageData(imgData, 0, 0);

  }, [isHeatmapVisible, telemetry.clickMap]);

  return (
    <div className={`absolute inset-0 pointer-events-none z-[100] overflow-hidden bg-black/5 backdrop-blur-[1px] transition-all duration-700 ${isHeatmapVisible ? 'opacity-100' : 'opacity-0'}`}>
      <canvas ref={canvasRef} className="w-full h-full opacity-90" />
      
      <div className={`fixed bottom-24 right-8 bg-fitbod-card/90 p-5 rounded-[32px] border border-white/10 backdrop-blur-xl shadow-2xl transition-all duration-700 max-w-[200px] ${isHeatmapVisible ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0'}`}>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-fitbod-accent animate-pulse" />
          <div className="text-[10px] font-black uppercase text-white tracking-widest">Canvas Render Engine</div>
        </div>
        
        <div className="h-2 w-full rounded-full bg-gradient-to-r from-blue-500 via-green-400 via-yellow-300 to-red-500 mb-3 opacity-80" />
        
        <div className="flex justify-between text-[8px] font-bold text-fitbod-muted uppercase mb-4">
          <span>Cold</span>
          <span>Hot</span>
        </div>

        <div className="space-y-2 border-t border-white/5 pt-4">
          <div className="flex justify-between">
            <span className="text-[8px] text-fitbod-muted font-bold uppercase">Всього кліків:</span>
            <span className="text-[9px] text-white font-black">{telemetry.clickMap?.length || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[8px] text-fitbod-muted font-bold uppercase">Статус:</span>
            <span className="text-[9px] text-fitbod-accent font-black">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeatmapOverlay;
