import { createSlice } from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';
import exerciseData from '../data/exercises.json';

const initialState = {
    isOnboardingComplete: false,
    isNewUser: null,
    currentUser: `користувач_${Math.floor(Math.random() * 1000)}`,
    seenHints: [],

    sessionToken: null,
    sessionId: null,

    sessions: [],
    gender: 'male',
    selectedMuscles: [],
    currentExercise: null,
    activeRoutineId: null,
    routine: [],
    exercises: exerciseData.exercises,

    isHeatmapVisible: false,
    isObserverOpen: false,
    isTimerActive: false,

    userBaseline: {
        avgHesitation: 2000,
        avgPathEfficiency: 0.8,
        isCalibrated: false,
        calibrationPoints: 0
    }
};

const appSlice = createSlice({
    name: 'app',
    initialState,
    reducers: {
        setOnboardingChoice: (state, action) => {
            state.isNewUser = action.payload;
            state.isOnboardingComplete = true;
        },

        setSessionData: (state, action) => {
            state.sessionToken = action.payload.sessionToken;
            state.sessionId = action.payload.sessionId;
        },

        clearSession: (state) => {
            state.sessionToken = null;
            state.sessionId = null;
        },

        resetApp: () => initialState,

        updateBaseline: (state, action) => {
            state.userBaseline = { ...state.userBaseline, ...action.payload };
        },

        toggleMuscle: (state, action) => {
            const muscle = action.payload;
            const idx = state.selectedMuscles.indexOf(muscle);
            if (idx >= 0) {
                state.selectedMuscles.splice(idx, 1);
            } else {
                state.selectedMuscles.push(muscle);
            }

            if (state.selectedMuscles.length === 0) {
                state.currentExercise = null;
                state.activeRoutineId = null;
            }
        },

        clearMuscles: (state) => {
            state.selectedMuscles = [];
            state.currentExercise = null;
            state.activeRoutineId = null;
        },

        addToRoutine: (state, action) => {
            state.routine.push({
                ...action.payload,
                routineId: `rt-${Date.now()}-${Math.random()}`
            });
        },

        removeFromRoutine: (state, action) => {
            state.routine = state.routine.filter(ex => ex.routineId !== action.payload);
            if (state.activeRoutineId === action.payload) {
                state.activeRoutineId = null;
            }
        },

        setRoutine: (state, action) => {
            state.routine = action.payload;
        },

        clearRoutine: (state) => {
            state.routine = [];
        },

        setActiveRoutineId: (state, action) => {
            const routineId = action.payload;
            const ex = state.routine.find(e => e.routineId === routineId);
            if (ex) {
                state.currentExercise = ex;
                state.activeRoutineId = routineId;
            } else {
                state.activeRoutineId = null;
            }
        },

        setCurrentExerciseById: (state, action) => {
            if (!action.payload) {
                state.currentExercise = null;
                state.activeRoutineId = null;
                return;
            }
            const ex = state.exercises.find(e => e.id === action.payload);
            if (ex) {
                state.currentExercise = ex;
                state.activeRoutineId = null;
            } else {
                state.currentExercise = null;
                state.activeRoutineId = null;
            }
        },

        setIsTimerActive: (state, action) => {
            state.isTimerActive = action.payload;
        },

        logSession: (state, action) => {
            state.sessions.push({ ...action.payload, id: Date.now() });
        },

        toggleObserver: (state) => {
            state.isObserverOpen = !state.isObserverOpen;
        },

        toggleHeatmap: (state) => {
            state.isHeatmapVisible = !state.isHeatmapVisible;
        },

        setGender: (state, action) => {
            state.gender = action.payload;
        },

        addSeenHint: (state, action) => {
            if (!state.seenHints.includes(action.payload)) {
                state.seenHints.push(action.payload);
            }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(REHYDRATE, (state, action) => {
            if (!action.payload?.app) return;
            state.exercises = [...exerciseData.exercises];
            if (state.currentExercise?.id) {
                const fresh = exerciseData.exercises.find(ex => ex.id === state.currentExercise.id);
                if (fresh) state.currentExercise = { ...fresh };
            }
            if (Array.isArray(state.routine)) {
                state.routine = state.routine.map(item => {
                    const fresh = exerciseData.exercises.find(ex => ex.id === item.id);
                    return fresh ? { ...fresh, routineId: item.routineId } : item;
                });
            }
        });
    }
});

export const {
    setOnboardingChoice,
    setSessionData,
    clearSession,
    resetApp,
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
} = appSlice.actions;

export default appSlice.reducer;
