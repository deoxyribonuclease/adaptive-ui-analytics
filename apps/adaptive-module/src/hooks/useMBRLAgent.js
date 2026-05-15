import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { store } from '../store/index';
import {
    updateTelemetry,
    updateWorldModel,
    setActiveHint,
    setRecommendedMode,
    setUiMode,
    setFocusHierarchy,
    setElasticity,
    setAdaptationConfig,
    logInteraction,
    incrementTickIndex,
    UI_MODES,
    DEFAULT_ADAPTATION_CONFIG
} from '../store/runtimeSlice';
import { updateBaseline } from '../store/appSlice';
import {
    calculateCognitiveLoad,
    calculateReward,
    calculateNextPredictedSuccess,
    recommendUIMode,
    calculateEffectiveness,
    calculateEfficiency,
    calculateSatisfaction,
    calculateUXScore,
    detectPatterns,
    calculateFocusHierarchy,
    calculateElasticity,
    smoothMetric,
    simulateNextState
} from '../utils/adaptabilityEngine';
import * as telemetryApi from '../api/telemetryApi';

const METRICS_SEND_EVERY_N_TICKS = 10;

export const useMBRLAgent = () => {
    const dispatch = useDispatch();

    const sessions  = useSelector(state => state.app.sessions);
    const isNewUser = useSelector(state => state.app.isNewUser);

    useEffect(() => {
        let eventSource = null;
        try {
            eventSource = new EventSource('http://localhost:3001/api/research/adaptation-stream');
            eventSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data && typeof data === 'object') {
                        dispatch(setAdaptationConfig(data));
                    }
                } catch (e) {
                    console.warn('[SSE] Parse error:', e);
                }
            };
            eventSource.onerror = () => {
                if (eventSource) eventSource.close();
            };
        } catch (err) {
        }

        return () => {
            if (eventSource) eventSource.close();
        };
    }, [dispatch]);

    useEffect(() => {
        const cycle = setInterval(() => {
            const appState     = store.getState().app;
            const runtimeState = store.getState().runtime;
            const themeState   = store.getState().theme;

            const {
                isOnboardingComplete,
                selectedMuscles = [],
                currentExercise,
                isTimerActive,
                userBaseline = { avgHesitation: 2000, avgPathEfficiency: 0.8, isCalibrated: false, calibrationPoints: 0 },
                routine = [],
                activeRoutineId,
                sessions: sessionsSnap = [],
            } = appState;

            const {
                telemetry = {},
                worldModel = {},
                focusHierarchy: prevHierarchy = { primary: 1, secondary: 1, tertiary: 1 },
                elasticity:     prevElasticity = 1.0,
                uiMode = UI_MODES.STANDARD,
                metricsTickIndex = 0,
                activeHint,
                adaptationConfig = DEFAULT_ADAPTATION_CONFIG
            } = runtimeState;

            const theme = themeState?.theme || 'dark';

            if (!isOnboardingComplete) return;

            const now = Date.now();
            const {
                hesitationTime = 0,
                errorRate      = 0,
                pathEfficiency = 1,
                lastClickTime = now,
                startTime = now,
                lastActionTimestamp = 0,
            } = telemetry;

            const isStatic   = uiMode === UI_MODES.STATIC;
            const isAssisted = uiMode === UI_MODES.ASSISTED;

            const currentRunSessions = sessionsSnap.filter(s => s.id >= startTime);
            const lastSession = currentRunSessions.length > 0
                ? currentRunSessions[currentRunSessions.length - 1]
                : null;
            const isResting = Boolean(
                lastSession &&
                currentExercise &&
                lastSession.exercise === currentExercise.name &&
                !isTimerActive
            );

            const timeSinceLastCorrectAction = (now - lastActionTimestamp) / 1000;
            const isInStabilityBuffer = timeSinceLastCorrectAction < 1.5;

            const sessionElapsed = (now - startTime) / 1000;
            if (sessionElapsed < 20 && !userBaseline.isCalibrated) {
                const newPoints = (userBaseline.calibrationPoints || 0) + 1;
                dispatch(updateBaseline({
                    avgHesitation:     (((userBaseline.avgHesitation || 2000) * (userBaseline.calibrationPoints || 0)) + hesitationTime) / newPoints,
                    avgPathEfficiency: (((userBaseline.avgPathEfficiency || 0.8) * (userBaseline.calibrationPoints || 0)) + pathEfficiency) / newPoints,
                    calibrationPoints: newPoints,
                }));
            } else if (sessionElapsed >= 20 && !userBaseline.isCalibrated) {
                dispatch(updateBaseline({ isCalibrated: true }));
            }

            if (isTimerActive || isResting) {
                dispatch(updateTelemetry({ lastClickTime: now, hesitationTime: 0 }));
            }

            const liveHesitationBase = (isTimerActive || isResting) ? 0 : Math.max(hesitationTime, now - lastClickTime);
            const hesitationCredit   = pathEfficiency > 0.75 ? (pathEfficiency - 0.75) * 16000 : 0;
            const liveHesitation     = Math.max(0, liveHesitationBase - hesitationCredit);
            const decayedErrorRate   = Math.max(0, errorRate - 0.002);
            const hesitationDecay    = pathEfficiency > 0.85 ? 400 : 50;

            dispatch(updateTelemetry({
                errorRate:     decayedErrorRate,
                hesitationTime: Math.max(0, liveHesitation - hesitationDecay),
            }));

            const cognitiveLoad = calculateCognitiveLoad(liveHesitation,decayedErrorRate,userBaseline);
            const reward            = isResting ? 1.0 : calculateReward(pathEfficiency, cognitiveLoad);
            const simulatedSuccess  = simulateNextState(worldModel.predictedSuccess ?? 0.8, 0, reward);
            const predictedSuccess  = calculateNextPredictedSuccess(simulatedSuccess, reward);
            const effectiveness     = calculateEffectiveness(decayedErrorRate);
            const efficiency        = calculateEfficiency(pathEfficiency, liveHesitation, userBaseline);
            const satisfaction      = calculateSatisfaction(predictedSuccess);
            const uxScore           = calculateUXScore(effectiveness, efficiency, satisfaction);

            const focusStatus = (isResting || isInStabilityBuffer)
                ? 'stable'
                : (uxScore > 90 && pathEfficiency > 0.95) ? 'expert'
                : (uxScore < 60 || reward < 0.6) ? 'confused'
                : 'stable';

            dispatch(updateWorldModel({
                predictedSuccess,
                stressLevel: isResting ? 0 : cognitiveLoad,
                focusStatus,
            }));

            let targetHierarchy = (isStatic || !adaptationConfig?.focus)
                ? { primary: 1, secondary: 1, tertiary: 1 }
                : calculateFocusHierarchy(cognitiveLoad, focusStatus);

            if (isAssisted && !isResting && !isInStabilityBuffer && adaptationConfig?.focus) {
                if (selectedMuscles.length === 0 || routine.length === 0 || !activeRoutineId) {
                    targetHierarchy.tertiary = 0.1;
                }
            }

            const safePrevH = prevHierarchy || { primary: 1, secondary: 1, tertiary: 1 };
            const safePrevE = prevElasticity != null ? prevElasticity : 1.0;

            const isPhysiologicalPause = isTimerActive || isResting;

            if (isPhysiologicalPause || isStatic || !adaptationConfig?.focus) {
                targetHierarchy = { primary: 1, secondary: 1, tertiary: 1 };
            } else if (isInStabilityBuffer) {
                targetHierarchy = { ...safePrevH };
            }

            let targetElasticity = (isStatic || !adaptationConfig?.scale)
                ? 1.0
                : calculateElasticity(decayedErrorRate, pathEfficiency);
            if (isInStabilityBuffer && !isStatic && adaptationConfig?.scale) {
                targetElasticity = safePrevE;
            }

            const S_FACTOR = 0.1;

            const smoothedHierarchy = {
                primary:   smoothMetric(safePrevH.primary   != null ? safePrevH.primary   : 1, targetHierarchy.primary,   S_FACTOR),
                secondary: smoothMetric(safePrevH.secondary != null ? safePrevH.secondary : 1, targetHierarchy.secondary, S_FACTOR),
                tertiary:  smoothMetric(safePrevH.tertiary  != null ? safePrevH.tertiary  : 1, targetHierarchy.tertiary,  S_FACTOR),
            };
            const smoothedElasticity = smoothMetric(safePrevE, targetElasticity, 0.1);

            dispatch(setFocusHierarchy(smoothedHierarchy));
            dispatch(setElasticity(smoothedElasticity));
            dispatch(setRecommendedMode(recommendUIMode(predictedSuccess, UI_MODES)));

            dispatch(updateTelemetry({
                currentReward:  reward,
                uxScore,
                activePatterns: detectPatterns(
                    telemetry, worldModel,
                    { selectedMuscles, currentExercise, isTimerActive: isTimerActive || isResting }
                ),
                effectiveness,
                efficiency,
                satisfaction,
            }));

            const timeSinceLastAction = now - (lastClickTime || now);
            const isConfused = focusStatus === 'confused';

            if (!isAssisted && activeHint) {
                dispatch(setActiveHint(null));
            } else if (isAssisted && activeHint) {
                let actionDone = false;
                if (activeHint.id === 'step1_muscles' && selectedMuscles.length > 0) actionDone = true;
                if (activeHint.id === 'step2_routine' && routine.length > 0) actionDone = true;
                if (activeHint.id === 'step3_start' && activeRoutineId) actionDone = true;
                if (activeHint.id === 'step4_play' && isTimerActive) {
                    actionDone = true;
                    dispatch(setUiMode(UI_MODES.STANDARD));
                    dispatch(logInteraction({ type: 'onboarding_auto_switch', from: UI_MODES.ASSISTED, to: UI_MODES.STANDARD }));
                    telemetryApi.postEvent({
                        timestamp: Date.now(),
                        eventType: 'mode_switch',
                        uiModeAtTime: UI_MODES.STANDARD,
                        themeAtTime: theme,
                        metadata: { trigger: 'onboarding_complete' }
                    });
                }
                if (actionDone || isResting) dispatch(setActiveHint(null));
            }

            const shouldShowHint = isAssisted && !isResting && (
                (isNewUser && timeSinceLastAction > 3000) ||
                isConfused
            );

            if (shouldShowHint && !activeHint) {
                if (selectedMuscles.length === 0) {
                    dispatch(setActiveHint({ id: 'step1_muscles', text: "Крок 1: Оберіть м'язи на мапі", target: 'muscle-map' }));
                    telemetryApi.postEvent({ timestamp: Date.now(), eventType: 'hint_shown', uiModeAtTime: uiMode, themeAtTime: theme, metadata: { hintId: 'step1_muscles' } });
                } else if (routine.length === 0) {
                    dispatch(setActiveHint({ id: 'step2_routine', text: 'Крок 2: Додайте вправу до комплексу (+)', target: 'exercise-select' }));
                    telemetryApi.postEvent({ timestamp: Date.now(), eventType: 'hint_shown', uiModeAtTime: uiMode, themeAtTime: theme, metadata: { hintId: 'step2_routine' } });
                } else if (!activeRoutineId) {
                    dispatch(setActiveHint({ id: 'step3_start', text: 'Крок 3: Натисніть Play у списку вправ', target: 'routine-list' }));
                    telemetryApi.postEvent({ timestamp: Date.now(), eventType: 'hint_shown', uiModeAtTime: uiMode, themeAtTime: theme, metadata: { hintId: 'step3_start' } });
                } else if (!isTimerActive) {
                    dispatch(setActiveHint({ id: 'step4_play', text: 'Крок 4: Почніть підхід', target: 'action-zone' }));
                    telemetryApi.postEvent({ timestamp: Date.now(), eventType: 'hint_shown', uiModeAtTime: uiMode, themeAtTime: theme, metadata: { hintId: 'step4_play' } });
                }
            }

            dispatch(incrementTickIndex());
            if (metricsTickIndex > 0 && metricsTickIndex % METRICS_SEND_EVERY_N_TICKS === 0) {
                telemetryApi.postMetrics({
                    timestamp:     now,
                    tickIndex:     metricsTickIndex,
                    uiModeAtTime:  uiMode,
                    themeAtTime:   theme,
                    hesitationTime: liveHesitation,
                    errorRate:     decayedErrorRate,
                    pathEfficiency,
                    cognitiveLoad,
                    reward,
                    effectiveness,
                    efficiency,
                    satisfaction,
                    uxScore,
                    predictedSuccess,
                    stressLevel:   cognitiveLoad,
                    focusStatus,
                    activePatterns: detectPatterns(telemetry, worldModel, { selectedMuscles, currentExercise, isTimerActive })
                });
            }

        }, 500);

        return () => clearInterval(cycle);
    }, [sessions, isNewUser]);
};

export default useMBRLAgent;
