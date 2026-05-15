import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { UI_MODES, ADAPTIVE_STATUS } from '../store/runtimeSlice';
import { calculateReward } from '../utils/adaptabilityEngine';

export const useAdaptiveUI = (targetId = null) => {
    const uiMode          = useSelector(state => state.runtime.uiMode);
    const focusHierarchy  = useSelector(state => state.runtime.focusHierarchy);
    const elasticity      = useSelector(state => state.runtime.elasticity);
    const activeHint      = useSelector(state => state.runtime.activeHint);
    const worldModel      = useSelector(state => state.runtime.worldModel);
    const uxScore         = useSelector(state => state.runtime.telemetry?.uxScore ?? 0);
    const recommendedMode = useSelector(state => state.runtime.recommendedMode);
    const adaptationConfig = useSelector(state => state.runtime.adaptationConfig);

    const isStatic   = uiMode === UI_MODES.STATIC;
    const isAssisted = uiMode === UI_MODES.ASSISTED;
    const isStandard = uiMode === UI_MODES.STANDARD;

    const isHighlightAllowed = Boolean(adaptationConfig?.highlight ?? true);

    const { stressLevel = 0, focusStatus = 'stable' } = worldModel || {};
    const isStressed = !isStatic && isHighlightAllowed && stressLevel > 0.6;
    const isExpert   = !isStatic && focusStatus === 'expert';

    const cognitiveLoad = stressLevel;

    const isFocusAllowed = Boolean(adaptationConfig?.focus ?? true);
    const hierarchy = (isStatic || !isFocusAllowed)
        ? { primary: 1, secondary: 1, tertiary: 1 }
        : (focusHierarchy || { primary: 1, secondary: 1, tertiary: 1 });

    const isScaleAllowed = Boolean(adaptationConfig?.scale ?? true);
    const currentElasticity = (isStatic || !isScaleAllowed) ? 1.0 : (elasticity || 1.0);

    const isHighlighted = !isStatic && isHighlightAllowed && activeHint?.target === targetId;

    const currentStatus = isStressed
        ? ADAPTIVE_STATUS.STRESSED
        : (isExpert ? ADAPTIVE_STATUS.EXPERT : ADAPTIVE_STATUS.STABLE);

    return {
        hierarchy,
        elasticity: currentElasticity,
        isHighlighted,
        isHighlightAllowed,
        isStatic,
        isAssisted,
        isStandard,
        isStressed,
        isExpert,
        cognitiveLoad,
        uxScore,
        currentStatus,
        activeHint: (isStatic || !isHighlightAllowed) ? null : activeHint,
        uiMode,
        focusHierarchy: hierarchy,
        worldModel,
        recommendedMode,
        adaptationConfig
    };
};

export const useExercisePriority = (catalog, routine, isSortEnabled) => {
    const cognitiveLoad = useSelector(state => state.runtime.worldModel?.stressLevel ?? 0);

    return useMemo(() => {
        if (!isSortEnabled) {
            return catalog.map(ex => ({ ...ex, isTopTier: false, adaptiveReward: 0 }));
        }

        const musclesInRoutine = new Set(routine.flatMap(r => r.muscles || []));
        const ranked = catalog.map(ex => {
            const isNewMuscle = ex.muscles.some(m => !musclesInRoutine.has(m));
            const reward = calculateReward(isNewMuscle ? 0.9 : 0.4, cognitiveLoad);
            return { ...ex, adaptiveReward: reward };
        });

        const topIds = new Set(
            [...ranked]
                .sort((a, b) => b.adaptiveReward - a.adaptiveReward)
                .slice(0, 2)
                .map(ex => ex.id)
        );

        return ranked.map(ex => ({ ...ex, isTopTier: topIds.has(ex.id) }));
    }, [catalog, routine, cognitiveLoad, isSortEnabled]);
};

export default useAdaptiveUI;
