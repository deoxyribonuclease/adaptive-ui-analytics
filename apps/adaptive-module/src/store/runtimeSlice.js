import { createSlice } from '@reduxjs/toolkit';

export const UI_MODES = {
    ASSISTED: 'ПІДТРИМКА',
    STANDARD: 'СТАНДАРТ',
    STATIC: 'СТАТИКА',
};

export const WORKOUT_DIFFICULTY = {
    EASY: 'ЛЕГКО',
    MEDIUM: 'СЕРЕДНЬО',
    HARD: 'ВАЖКО',
};

export const ADAPTIVE_STATUS = {
    STRESSED: { label: 'Adaptive Focus: Active', color: 'bg-accent animate-pulse' },
    EXPERT:   { label: 'Experience Level: Expert', color: 'bg-blue-500' },
    STABLE:   { label: 'System Status: Stable', color: 'bg-blue-400' }
};

export const DEFAULT_ADAPTATION_CONFIG = {
    focus: true,
    scale: true,
    highlight: true,
    sort: true,
};

const createInitialTelemetry = () => ({
    hesitationTime: 0,
    errorRate: 0,
    pathEfficiency: 1,
    currentReward: 1,
    uxScore: 0,
    effectiveness: 0,
    efficiency: 0,
    satisfaction: 0,
    totalClicks: 0,
    interactionLog: [],
    clickMap: [],
    lastClickTime: Date.now(),
    lastActionTimestamp: 0,
    startTime: Date.now(),
    activePatterns: []
});

const initialState = {
    telemetry: createInitialTelemetry(),
    worldModel: {
        predictedSuccess: 0.8,
        stressLevel: 0,
        focusStatus: 'stable',
        experienceLevel: 0
    },
    uiMode: UI_MODES.STANDARD,
    workoutDifficulty: WORKOUT_DIFFICULTY.MEDIUM,
    recommendedMode: UI_MODES.STANDARD,
    activeHint: null,
    guideStepDone: false,
    focusHierarchy: { primary: 1, secondary: 1, tertiary: 1 },
    elasticity: 1.0,
    currentPage: 'workout',
    metricsTickIndex: 0,
    adaptationConfig: { ...DEFAULT_ADAPTATION_CONFIG }
};

const runtimeSlice = createSlice({
    name: 'runtime',
    initialState,
    reducers: {
        updateTelemetry: (state, action) => {
            state.telemetry = { ...state.telemetry, ...action.payload };
        },

        updateWorldModel: (state, action) => {
            state.worldModel = { ...state.worldModel, ...action.payload };
        },

        setUiMode: (state, action) => {
            if (state.uiMode !== action.payload) {
                state.activeHint = null;
                state.guideStepDone = false;
                state.uiMode = action.payload;
            }
        },

        completeGuideStep: (state) => {
            if (state.uiMode !== UI_MODES.ASSISTED) return;
            state.guideStepDone = true;
            if (state.activeHint?.id === 'step4_guide') state.activeHint = null;
        },

        setWorkoutDifficulty: (state, action) => {
            state.workoutDifficulty = action.payload;
        },

        setRecommendedMode: (state, action) => {
            state.recommendedMode = action.payload;
        },

        setActiveHint: (state, action) => {
            state.activeHint = action.payload;
        },

        setCurrentPage: (state, action) => {
            state.currentPage = action.payload;
        },

        setAdaptationConfig: (state, action) => {
            state.adaptationConfig = { ...state.adaptationConfig, ...action.payload };
        },

        logInteraction: (state, action) => {
            const { type, ...metadata } = action.payload;
            const log = state.telemetry.interactionLog;
            const newEntry = { type, timestamp: Date.now(), ...metadata };
            state.telemetry.interactionLog = [...log.slice(-99), newEntry];
        },

        addClick: (state, action) => {
            const { x, y, target = 'unknown', type = 'click', frustration = false } = action.payload;
            state.telemetry.totalClicks += 1;
            state.telemetry.clickMap = [
                ...state.telemetry.clickMap,
                { x, y, timestamp: Date.now() }
            ];
            const log = state.telemetry.interactionLog;
            state.telemetry.interactionLog = [
                ...log.slice(-99),
                { type, timestamp: Date.now(), x, y, target, ...(frustration ? { frustration: true } : {}) }
            ];
        },

        setFocusHierarchy: (state, action) => {
            state.focusHierarchy = action.payload;
        },

        setElasticity: (state, action) => {
            state.elasticity = action.payload;
        },

        incrementTickIndex: (state) => {
            state.metricsTickIndex += 1;
        },

        resetRuntime: (state) => {
            state.telemetry = createInitialTelemetry();
            state.worldModel = {
                predictedSuccess: 0.8,
                stressLevel: 0,
                focusStatus: 'stable',
                experienceLevel: 0
            };
            state.uiMode = UI_MODES.STANDARD;
            state.workoutDifficulty = WORKOUT_DIFFICULTY.MEDIUM;
            state.activeHint = null;
            state.guideStepDone = false;
            state.focusHierarchy = { primary: 1, secondary: 1, tertiary: 1 };
            state.elasticity = 1.0;
            state.currentPage = 'workout';
            state.metricsTickIndex = 0;
            state.adaptationConfig = { ...DEFAULT_ADAPTATION_CONFIG };
        }
    }
});

export const {
    updateTelemetry,
    updateWorldModel,
    setUiMode,
    setWorkoutDifficulty,
    setRecommendedMode,
    setActiveHint,
    completeGuideStep,
    setCurrentPage,
    setAdaptationConfig,
    logInteraction,
    addClick,
    setFocusHierarchy,
    setElasticity,
    incrementTickIndex,
    resetRuntime
} = runtimeSlice.actions;

export default runtimeSlice.reducer;
