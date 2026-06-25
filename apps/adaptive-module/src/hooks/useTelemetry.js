import { useEffect, useRef } from 'react';
import useStore from '../store/useStore';
import useRuntimeStore from '../store/useRuntimeStore';
import { calculatePathEfficiency } from '../utils/adaptabilityEngine';
import * as telemetryApi from '../api/telemetryApi';
import { store } from '../store/index';

export const useTelemetry = () => {
  const mousePath = useRef([]);
  const newPointsSinceRecalc = useRef(0);
  const lastActivityTime = useRef(Date.now());

  useEffect(() => {
    const recordActivity = (isRealAction = false) => {
      const now = Date.now();
      const hesitation = now - lastActivityTime.current;
      const { updateTelemetry } = useRuntimeStore.getState();

      if (hesitation > 1000 && hesitation < 15000) {
        updateTelemetry({ hesitationTime: hesitation });
      }

      lastActivityTime.current = now;

      if (isRealAction) {
        updateTelemetry({ lastClickTime: now, hesitationTime: 0 });
      }
    };

    const handleMouseMove = (e) => {
      const { isOnboardingComplete } = useStore.getState();
      if (!isOnboardingComplete) return;

      const { updateTelemetry } = useRuntimeStore.getState();

      const lastPoint = mousePath.current[mousePath.current.length - 1];
      if (lastPoint) {
        const dx = e.clientX - lastPoint.x;
        const dy = e.clientY - lastPoint.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 10) return;
      }

      mousePath.current.push({ x: e.clientX, y: e.clientY, t: Date.now() });
      if (mousePath.current.length > 100) mousePath.current.shift();
      newPointsSinceRecalc.current += 1;

      if (mousePath.current.length > 40 && newPointsSinceRecalc.current >= 5) {
        newPointsSinceRecalc.current = 0;
        updateTelemetry({ pathEfficiency: calculatePathEfficiency(mousePath.current) });
      }

      if (mousePath.current.length % 15 === 0) recordActivity(false);
    };

    const handleKeyDown = (e) => {
      const { updateTelemetry, telemetry } = useRuntimeStore.getState();
      if (e.key === 'Backspace' || e.key === 'Delete') {
        const currentRate = telemetry?.errorRate || 0;
        updateTelemetry({ errorRate: Math.min(1, currentRate + 0.2) });
      }
      recordActivity(true);
    };

    const handleClick = (e) => {
      const { addClick, updateTelemetry, telemetry, uiMode } = useRuntimeStore.getState();
      const theme = store.getState().theme?.theme || 'dark';
      const now = Date.now();

      const x = e.pageX;
      const y = e.pageY;

      const interactiveTarget = e.target.closest('button, select, input, [role="button"], a, path, svg');
      const isMuscleMap = e.target.closest('.muscle-map') || e.target.tagName === 'path';

      const targetName = interactiveTarget
        ? (interactiveTarget.innerText || interactiveTarget.placeholder || interactiveTarget.name || interactiveTarget.tagName || 'ELEMENT')
        : 'EMPTY_SPACE';

      let isUsefulAction = false;
      let eventType = 'click';

      const currentRate = telemetry?.errorRate || 0;
      let errorDelta = 0;
      const telemetryPatch = {};

      if (!interactiveTarget && !isMuscleMap) {
        eventType = 'dead_click';
        errorDelta += 0.15;
      } else {
        isUsefulAction = true;
        if (interactiveTarget) {
          errorDelta -= 0.3;
          telemetryPatch.lastActionTimestamp = now;
        }
      }

      const log = telemetry?.interactionLog || [];
      const lastClick = log.filter(l => l.type === 'click' || l.type === 'dead_click').pop();
      const isFrustration = Boolean(lastClick && (now - lastClick.timestamp < 250));
      if (isFrustration) errorDelta += 0.05;

      telemetryPatch.errorRate = Math.max(0, Math.min(1, currentRate + errorDelta));
      updateTelemetry(telemetryPatch);

      if (eventType === 'dead_click') {
        telemetryApi.postEvent({
          timestamp: now,
          eventType: 'dead_click',
          x,
          y,
          targetElement: 'EMPTY_SPACE',
          uiModeAtTime: uiMode,
          themeAtTime: theme
        });
      }

      if (isFrustration) {
        telemetryApi.postEvent({
          timestamp: now,
          eventType: 'frustration_click',
          x,
          y,
          targetElement: String(targetName).slice(0, 64),
          uiModeAtTime: uiMode,
          themeAtTime: theme
        });
      }

      addClick({ x, y, target: String(targetName).slice(0, 20), type: eventType, frustration: isFrustration });
      recordActivity(isUsefulAction);

      if (eventType === 'click') {
        telemetryApi.postEvent({
          timestamp: now,
          eventType: 'click',
          x,
          y,
          targetElement: String(targetName).slice(0, 64),
          uiModeAtTime: uiMode,
          themeAtTime: theme
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClick);
    };
  }, []);

  return null;
};

export default useTelemetry;
