import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  updateTelemetry,
  updateWorldModel,
  setUiMode,
  setWorkoutDifficulty,
  setRecommendedMode,
  setActiveHint,
  setCurrentPage,
  setAdaptationConfig,
  logInteraction,
  addClick,
  setFocusHierarchy,
  setElasticity,
  incrementTickIndex,
  resetRuntime,
  UI_MODES,
  WORKOUT_DIFFICULTY,
  ADAPTIVE_STATUS,
  DEFAULT_ADAPTATION_CONFIG
} from './runtimeSlice';
import { store } from './index';

export { UI_MODES, WORKOUT_DIFFICULTY, ADAPTIVE_STATUS, DEFAULT_ADAPTATION_CONFIG };

export const useRuntimeStore = (selector) => {
  const dispatch = useDispatch();
  const selectedState = useSelector(selector ? (state => selector(state.runtime)) : (state => state.runtime));

  const actions = {
    updateTelemetry: useCallback((payload) => dispatch(updateTelemetry(payload)), [dispatch]),
    updateWorldModel: useCallback((payload) => dispatch(updateWorldModel(payload)), [dispatch]),
    setUiMode: useCallback((payload) => dispatch(setUiMode(payload)), [dispatch]),
    setWorkoutDifficulty: useCallback((payload) => dispatch(setWorkoutDifficulty(payload)), [dispatch]),
    setRecommendedMode: useCallback((payload) => dispatch(setRecommendedMode(payload)), [dispatch]),
    setActiveHint: useCallback((payload) => dispatch(setActiveHint(payload)), [dispatch]),
    setCurrentPage: useCallback((payload) => dispatch(setCurrentPage(payload)), [dispatch]),
    setAdaptationConfig: useCallback((payload) => dispatch(setAdaptationConfig(payload)), [dispatch]),
    logInteraction: useCallback((typeOrPayload, metadata = {}) => {
      const payload = typeof typeOrPayload === 'string'
        ? { type: typeOrPayload, ...metadata }
        : typeOrPayload;
      dispatch(logInteraction(payload));
    }, [dispatch]),
    addClick: useCallback((x, y, target = 'unknown') => {
      if (typeof x === 'object') {
        dispatch(addClick(x));
      } else {
        dispatch(addClick({ x, y, target }));
      }
    }, [dispatch]),
    setFocusHierarchy: useCallback((payload) => dispatch(setFocusHierarchy(payload)), [dispatch]),
    setElasticity: useCallback((payload) => dispatch(setElasticity(payload)), [dispatch]),
    incrementTickIndex: useCallback(() => dispatch(incrementTickIndex()), [dispatch]),
    resetRuntime: useCallback(() => dispatch(resetRuntime()), [dispatch])
  };

  if (selector && typeof selectedState !== 'object') {
    return selectedState;
  }

  return {
    ...selectedState,
    ...actions
  };
};

useRuntimeStore.getState = () => {
  const state = store.getState().runtime;
  return {
    ...state,
    updateTelemetry: (payload) => store.dispatch(updateTelemetry(payload)),
    updateWorldModel: (payload) => store.dispatch(updateWorldModel(payload)),
    setUiMode: (payload) => store.dispatch(setUiMode(payload)),
    setWorkoutDifficulty: (payload) => store.dispatch(setWorkoutDifficulty(payload)),
    setRecommendedMode: (payload) => store.dispatch(setRecommendedMode(payload)),
    setActiveHint: (payload) => store.dispatch(setActiveHint(payload)),
    setCurrentPage: (payload) => store.dispatch(setCurrentPage(payload)),
    setAdaptationConfig: (payload) => store.dispatch(setAdaptationConfig(payload)),
    logInteraction: (typeOrPayload, metadata = {}) => {
      const payload = typeof typeOrPayload === 'string'
        ? { type: typeOrPayload, ...metadata }
        : typeOrPayload;
      store.dispatch(logInteraction(payload));
    },
    addClick: (x, y, target = 'unknown') => {
      if (typeof x === 'object') {
        store.dispatch(addClick(x));
      } else {
        store.dispatch(addClick({ x, y, target }));
      }
    },
    setFocusHierarchy: (payload) => store.dispatch(setFocusHierarchy(payload)),
    setElasticity: (payload) => store.dispatch(setElasticity(payload)),
    incrementTickIndex: () => store.dispatch(incrementTickIndex()),
    resetRuntime: () => store.dispatch(resetRuntime()),
    setState: (updates) => {
      if (updates.focusHierarchy) store.dispatch(setFocusHierarchy(updates.focusHierarchy));
      if (updates.elasticity !== undefined) store.dispatch(setElasticity(updates.elasticity));
      if (updates.currentPage) store.dispatch(setCurrentPage(updates.currentPage));
      if (updates.adaptationConfig) store.dispatch(setAdaptationConfig(updates.adaptationConfig));
    }
  };
};

export default useRuntimeStore;
