const TelemetryEvent = require('../models/TelemetryEvent');
const UIAdaptation = require('../models/UIAdaptation');
const UXMetrics = require('../models/UXMetrics');

const saveEvent = async (sessionId, eventData) => {
    const {
        timestamp,
        eventType,
        x,
        y,
        targetElement,
        uiModeAtTime,
        themeAtTime,
        currentAdaptationId,
        metadata
    } = eventData;

    return TelemetryEvent.create({
        sessionId,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        eventType,
        x: x ?? null,
        y: y ?? null,
        targetElement: targetElement ? String(targetElement).slice(0, 64) : null,
        uiModeAtTime: uiModeAtTime || null,
        themeAtTime: themeAtTime || 'dark',
        currentAdaptationId: currentAdaptationId || null,
        metadata: metadata || null
    });
};

const saveAdaptation = async (sessionId, adaptationData) => {
    const {
        timestamp,
        fromMode,
        toMode,
        trigger,
        focusHierarchy,
        elasticity,
        worldModelState
    } = adaptationData;

    return UIAdaptation.create({
        sessionId,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        fromMode: fromMode || null,
        toMode,
        trigger: trigger || 'manual',
        focusHierarchy: focusHierarchy || null,
        elasticity: elasticity ?? 1.0,
        worldModelState: worldModelState || null
    });
};

const saveMetrics = async (sessionId, metricsData) => {
    const {
        timestamp,
        tickIndex,
        uiModeAtTime,
        themeAtTime,
        hesitationTime,
        errorRate,
        pathEfficiency,
        cognitiveLoad,
        reward,
        effectiveness,
        efficiency,
        satisfaction,
        uxScore,
        predictedSuccess,
        stressLevel,
        focusStatus,
        activePatterns
    } = metricsData;

    return UXMetrics.create({
        sessionId,
        timestamp: timestamp ? new Date(timestamp) : new Date(),
        tickIndex: tickIndex ?? 0,
        uiModeAtTime: uiModeAtTime || null,
        themeAtTime: themeAtTime || 'dark',
        hesitationTime: hesitationTime ?? null,
        errorRate: errorRate ?? null,
        pathEfficiency: pathEfficiency ?? null,
        cognitiveLoad: cognitiveLoad ?? null,
        reward: reward ?? null,
        effectiveness: effectiveness ?? null,
        efficiency: efficiency ?? null,
        satisfaction: satisfaction ?? null,
        uxScore: uxScore ?? null,
        predictedSuccess: predictedSuccess ?? null,
        stressLevel: stressLevel ?? null,
        focusStatus: focusStatus || 'stable',
        activePatterns: activePatterns || []
    });
};

const saveBatch = async (sessionId, { events = [], metrics = [], adaptations = [] }) => {
    const results = { events: 0, metrics: 0, adaptations: 0 };

    if (events.length > 0) {
        const eventRecords = events.map(e => ({
            sessionId,
            timestamp: e.timestamp ? new Date(e.timestamp) : new Date(),
            eventType: e.eventType,
            x: e.x ?? null,
            y: e.y ?? null,
            targetElement: e.targetElement ? String(e.targetElement).slice(0, 64) : null,
            uiModeAtTime: e.uiModeAtTime || null,
            themeAtTime: e.themeAtTime || 'dark',
            currentAdaptationId: e.currentAdaptationId || null,
            metadata: e.metadata || null
        }));
        await TelemetryEvent.bulkCreate(eventRecords);
        results.events = eventRecords.length;
    }

    if (metrics.length > 0) {
        const metricsRecords = metrics.map(m => ({ sessionId, ...m }));
        await UXMetrics.bulkCreate(metricsRecords);
        results.metrics = metricsRecords.length;
    }

    if (adaptations.length > 0) {
        const adaptationRecords = adaptations.map(a => ({ sessionId, ...a }));
        await UIAdaptation.bulkCreate(adaptationRecords);
        results.adaptations = adaptationRecords.length;
    }

    return results;
};

const exportSession = async (sessionId) => {
    const events = await TelemetryEvent.findAll({
        where: { sessionId },
        order: [['timestamp', 'ASC']]
    });
    const metrics = await UXMetrics.findAll({
        where: { sessionId },
        order: [['tickIndex', 'ASC']]
    });
    const adaptations = await UIAdaptation.findAll({
        where: { sessionId },
        order: [['timestamp', 'ASC']]
    });

    return { events, metrics, adaptations };
};

module.exports = { saveEvent, saveAdaptation, saveMetrics, saveBatch, exportSession };
