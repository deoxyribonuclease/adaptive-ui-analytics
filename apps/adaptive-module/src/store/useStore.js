import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  setOnboardingChoice,
  setSessionData,
  clearSession,
  updateBaseline,
  toggleMuscle,
  clearMuscles,
  addToRoutine,
  removeFromRoutine,
  setRoutine,
  clearRoutine,
  setActiveRoutineId,
  setCurrentExerciseById,
  setIsTimerActive,
  logSession,
  toggleObserver,
  toggleHeatmap,
  setGender,
  addSeenHint
} from './appSlice';
import { store } from './index';
import useRuntimeStore from './useRuntimeStore';

export const exportData = () => {
  const state = store.getState().app;
  const runtime = useRuntimeStore.getState();
  const { telemetry = {}, worldModel = {}, uiMode = 'СТАНДАРТ', currentPage = 'WorkoutDashboard' } = runtime;

  const sessionDuration = (Date.now() - (telemetry.startTime || Date.now())) / 1000;

  const getBrowserName = () => {
    const ua = navigator.userAgent;
    if (ua.includes("Firefox")) return "Mozilla Firefox";
    if (ua.includes("Chrome")) return "Google Chrome";
    return "Other Browser";
  };

  const fullReport = {
    subject: {
      id: state.currentUser,
      isNewUser: state.isNewUser,
      onboardingComplete: state.isOnboardingComplete,
      totalWorkouts: state.sessions?.length || 0,
      calibrated_baseline: state.userBaseline
    },
    device: {
      browser: getBrowserName(),
      screen: `${window.innerWidth}x${window.innerHeight}`
    },
    pages: {
      [currentPage]: {
        metrics: {
          effectiveness: (telemetry.effectiveness * 100 || 0).toFixed(1) + "%",
          efficiency: (telemetry.efficiency * 100 || 0).toFixed(1) + "%",
          satisfaction: (telemetry.satisfaction * 100 || 0).toFixed(1) + "%",
          ux_score: telemetry.uxScore || 0
        },
        adaptation: {
          currentMode: uiMode,
          stressLevel: Number(worldModel.stressLevel || 0).toFixed(4),
          predictedSuccess: Number(worldModel.predictedSuccess || 0.8).toFixed(4),
          status: worldModel.focusStatus,
          activePatterns: telemetry.activePatterns || []
        },
        behavior: {
          clicks: telemetry.totalClicks || 0,
          errorRate: Number(telemetry.errorRate || 0).toFixed(4),
          avgHesitation: Number(telemetry.hesitationTime || 0).toFixed(0) + "ms",
          avgPathEfficiency: ((telemetry.pathEfficiency || 1) * 100).toFixed(1) + "%",
          timeOnPage: sessionDuration.toFixed(1) + "s"
        },
        interactionLog: telemetry.interactionLog || [],
        heatmap: telemetry.clickMap || []
      }
    },
    session_history: state.sessions || []
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullReport, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", `NeuroFit_Data_${state.currentUser}.json`);
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
};

export const useStore = (selector) => {
  const dispatch = useDispatch();
  const selectedState = useSelector(selector ? (state => selector(state.app)) : (state => state.app));

  const actions = {
    updateBaseline: useCallback((data) => dispatch(updateBaseline(data)), [dispatch]),
    setIsTimerActive: useCallback((isActive) => dispatch(setIsTimerActive(isActive)), [dispatch]),
    addToRoutine: useCallback((item) => dispatch(addToRoutine(item)), [dispatch]),
    removeFromRoutine: useCallback((routineId) => dispatch(removeFromRoutine(routineId)), [dispatch]),
    setActiveRoutineId: useCallback((routineId) => dispatch(setActiveRoutineId(routineId)), [dispatch]),
    setCurrentExerciseById: useCallback((id) => dispatch(setCurrentExerciseById(id)), [dispatch]),
    toggleMuscle: useCallback((muscle) => dispatch(toggleMuscle(muscle)), [dispatch]),
    clearMuscles: useCallback(() => dispatch(clearMuscles()), [dispatch]),
    logSession: useCallback((session) => dispatch(logSession(session)), [dispatch]),
    setRoutine: useCallback((routine) => dispatch(setRoutine(routine)), [dispatch]),
    clearRoutine: useCallback(() => dispatch(clearRoutine()), [dispatch]),
    toggleObserver: useCallback(() => dispatch(toggleObserver()), [dispatch]),
    toggleHeatmap: useCallback(() => dispatch(toggleHeatmap()), [dispatch]),
    setOnboardingChoice: useCallback((choice) => dispatch(setOnboardingChoice(choice)), [dispatch]),
    setGender: useCallback((gender) => dispatch(setGender(gender)), [dispatch]),
    setSessionData: useCallback((data) => dispatch(setSessionData(data)), [dispatch]),
    clearSession: useCallback(() => dispatch(clearSession()), [dispatch]),
    addSeenHint: useCallback((hint) => dispatch(addSeenHint(hint)), [dispatch]),
    exportData
  };

  if (selector && typeof selectedState !== 'object') {
    return selectedState;
  }

  return {
    ...selectedState,
    baseline: selectedState?.userBaseline,
    ...actions
  };
};

useStore.getState = () => {
  const state = store.getState().app;
  return {
    ...state,
    baseline: state.userBaseline,
    updateBaseline: (data) => store.dispatch(updateBaseline(data)),
    setIsTimerActive: (isActive) => store.dispatch(setIsTimerActive(isActive)),
    addToRoutine: (item) => store.dispatch(addToRoutine(item)),
    removeFromRoutine: (routineId) => store.dispatch(removeFromRoutine(routineId)),
    setActiveRoutineId: (routineId) => store.dispatch(setActiveRoutineId(routineId)),
    setCurrentExerciseById: (id) => store.dispatch(setCurrentExerciseById(id)),
    toggleMuscle: (muscle) => store.dispatch(toggleMuscle(muscle)),
    clearMuscles: () => store.dispatch(clearMuscles()),
    logSession: (session) => store.dispatch(logSession(session)),
    setRoutine: (routine) => store.dispatch(setRoutine(routine)),
    clearRoutine: () => store.dispatch(clearRoutine()),
    toggleObserver: () => store.dispatch(toggleObserver()),
    toggleHeatmap: () => store.dispatch(toggleHeatmap()),
    setOnboardingChoice: (choice) => store.dispatch(setOnboardingChoice(choice)),
    setGender: (gender) => store.dispatch(setGender(gender)),
    setSessionData: (data) => store.dispatch(setSessionData(data)),
    clearSession: () => store.dispatch(clearSession()),
    addSeenHint: (hint) => store.dispatch(addSeenHint(hint)),
    exportData
  };
};

export default useStore;
