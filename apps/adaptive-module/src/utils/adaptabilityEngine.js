export const smoothPath = (points) => {
  if (!points || points.length < 3) return points || [];
  const smoothed = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    smoothed.push({
      x: (points[i-1].x + points[i].x + points[i+1].x) / 3,
      y: (points[i-1].y + points[i].y + points[i+1].y) / 3
    });
  }
  smoothed.push(points[points.length - 1]);
  return smoothed;
};

export const normalizeMetric = (value, baseline, type) => {
  const isCalibrated = baseline?.isCalibrated;

  if (type === 'hesitation') {
    const base = isCalibrated ? ((baseline.avgHesitation || 2000) * 10) : 35000;
    const safeValue = Math.max(0, Math.min(value, 300000));
    return Math.min(safeValue / base, 1);
  }

  if (type === 'efficiency') {
    const base = isCalibrated ? (baseline.avgPathEfficiency || 0.8) : 0.7;
    const safeValue = Math.max(0, Math.min(value, 1));
    return safeValue < base ? (safeValue / base) : 1;
  }

  return value;
};

export const simulateNextState = (currentState, action, reward) => {
  const K = 0.2;
  const predictedReward = reward * 1.1;
  const safeCurrent = currentState ?? 0.5;
  return (1 - K) * safeCurrent + K * predictedReward;
};

export const calculateCognitiveLoad = (hesitation, errorRate, baseline) => {
  const normHesitation = normalizeMetric(hesitation, baseline, 'hesitation');
  const normError = Math.max(0, Math.min(errorRate, 1));
  return Math.min((normHesitation * 0.7) + (normError * 0.3), 1);
};

export const calculateEffectiveness = (errorRate) => {
  const normError = Math.max(0, Math.min(errorRate, 1));
  return 1 - normError;
};

export const calculateEfficiency = (pathEfficiency, hesitationTime, baseline) => {
  const normPath = normalizeMetric(pathEfficiency, baseline, 'efficiency');
  const temporalEfficiency = Math.max(0, 1 - (Math.min(hesitationTime, 30000) / 25000));
  return Math.min((normPath * 0.7) + (temporalEfficiency * 0.3), 1);
};

export const calculateSatisfaction = (predictedSuccess) => Math.max(0, Math.min(predictedSuccess || 0, 1));

export const calculateReward = (pathEfficiency, cognitiveLoad) => {
  const safePE = Math.max(0, Math.min(pathEfficiency, 1));
  const safeCL = Math.max(0, Math.min(cognitiveLoad, 1));
  return Math.max(0, (safePE * 0.6) + (1 - safeCL) * 0.4 - 0.05);
};

export const calculateNextPredictedSuccess = (currentSuccess, reward) => {
  const K = 0.1;
  const safeCurrent = currentSuccess ?? 0.5;
  const safeReward = Math.max(0, Math.min(reward, 1));
  return (1 - K) * safeCurrent + K * safeReward;
};

export const smoothMetric = (prev, current, factor = 0.1) => {
  if (prev === undefined || prev === null || isNaN(prev)) return current;
  return prev + (current - prev) * factor;
};

export const calculateUXScore = (effectiveness, efficiency, satisfaction) => {
  const safeEff = Math.max(0, effectiveness || 0);
  const safeEffic = Math.max(0, efficiency || 0);
  const safeSat = Math.max(0, satisfaction || 0);

  const score = (safeEff * 40) + (safeEffic * 30) + (safeSat * 30);
  return Math.min(100, Math.max(0, Math.round(score)));
};

export const calculateFocusHierarchy = (stressLevel, focusStatus) => {
  if (stressLevel > 0.65) return { primary: 1, secondary: 0.25, tertiary: 0.1 };
  if (stressLevel > 0.35 || focusStatus === 'confused') return { primary: 1, secondary: 0.6, tertiary: 0.4 };
  return { primary: 1, secondary: 1, tertiary: 1 };
};

export const calculateElasticity = (errorRate, pathEfficiency) => {
  if (errorRate > 0.5 || pathEfficiency < 0.5) return 1.1;
  return 1.0;
};

export const detectPatterns = (telemetry, worldModel, state) => {
  const patterns = [];
  const { hesitationTime = 0, interactionLog = [] } = telemetry || {};
  const { selectedMuscles = [], currentExercise, isTimerActive } = state || {};
  if (isTimerActive) return [];
  if (hesitationTime > 8000 && selectedMuscles.length === 0) patterns.push("Потрібна допомога?");
  if (currentExercise && hesitationTime > 15000 && !isTimerActive) patterns.push("Чи готові почати?");
  const recentDeadClicks = interactionLog.slice(-15).filter(l => l.type === 'dead_click').length;
  if (recentDeadClicks >= 8) patterns.push("Труднощі з кліками?");
  return patterns;
};

export const calculatePathEfficiency = (points) => {
  if (!points || points.length < 5) return 1;
  const smoothed = smoothPath(points);
  const start = smoothed[0];
  const end = smoothed[smoothed.length - 1];
  const idealDist = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
  let actualDist = 0;
  for (let i = 1; i < smoothed.length; i++) {
    actualDist += Math.sqrt(Math.pow(smoothed[i].x - smoothed[i-1].x, 2) + Math.pow(smoothed[i].y - smoothed[i-1].y, 2));
  }
  if (actualDist > 25 && idealDist < 12) return 0.2;
  if (idealDist < 8) return 1;
  return actualDist > 0 ? Math.max(0, Math.min(idealDist / actualDist, 1)) : 1;
};

export const recommendUIMode = (predictedSuccess, UI_MODES) => {
  if ((predictedSuccess ?? 0.8) < 0.45) return UI_MODES.ASSISTED;
  return UI_MODES.STANDARD;
};
