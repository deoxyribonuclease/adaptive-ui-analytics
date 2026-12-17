import test from 'node:test';
import assert from 'node:assert/strict';
import runtime, { UI_MODES, completeGuideStep, setActiveHint, setUiMode } from '../src/store/runtimeSlice.js';
import { getWorkoutHint } from '../src/utils/workoutHints.js';

const workout = {
    selectedMuscles: ['arms'],
    routine: [{ routineId: 1 }],
    activeRoutineId: 1,
    currentExercise: { gifUrl: 'demo.gif' }
};

test('guide comes after selecting a routine item and before starting a set', () => {
    assert.equal(getWorkoutHint({ ...workout, activeRoutineId: null }).id, 'step3_start');
    const guide = getWorkoutHint(workout);
    assert.equal(guide.target, 'exercise-guide');
    let state = runtime(undefined, setUiMode(UI_MODES.ASSISTED));
    state = runtime(state, setActiveHint(guide));
    state = runtime(state, completeGuideStep());
    assert.equal(state.uiMode, UI_MODES.ASSISTED);
    assert.equal(state.activeHint, null);
    assert.equal(getWorkoutHint({ ...workout, ...state }).target, 'action-zone');
    state = runtime(state, setUiMode(UI_MODES.STANDARD));
    assert.equal(state.guideStepDone, false);
});

test('missing animation does not block the timer hint', () => {
    assert.equal(getWorkoutHint({ ...workout, currentExercise: {} }).target, 'action-zone');
});
