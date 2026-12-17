import exerciseData from '../data/exercises.json' with { type: 'json' };

export function getGuideUrl(exercise) {
    if (!exercise) return null;
    return exercise.gifUrl || exerciseData.exercises.find(item => item.id === exercise.id)?.gifUrl || null;
}

export function getWorkoutHint({ selectedMuscles, routine, activeRoutineId, currentExercise, guideStepDone }) {
    if (!selectedMuscles.length) {
        return { id: 'step1_muscles', text: "Крок 1: Оберіть м'язи на мапі", target: 'muscle-map' };
    }
    if (!routine.length) {
        return { id: 'step2_routine', text: 'Крок 2: Додайте вправу до комплексу (+)', target: 'exercise-select' };
    }
    if (!activeRoutineId) {
        return { id: 'step3_start', text: 'Крок 3: Натисніть Play у списку вправ', target: 'routine-list' };
    }
    if (!guideStepDone && getGuideUrl(currentExercise)) {
        return {
            id: 'step4_guide',
            text: 'Крок 4: Натисніть «?» біля назви вправи, щоб побачити техніку виконання. Перетягніть вікно за заголовок у зручне місце.',
            target: 'exercise-guide'
        };
    }
    return { id: 'step5_play', text: 'Крок 5: Почніть підхід', target: 'action-zone' };
}
