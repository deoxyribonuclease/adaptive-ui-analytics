const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const ResearchSession = require('../models/ResearchSession');
const UIAdaptation = require('../models/UIAdaptation');
const TelemetryEvent = require('../models/TelemetryEvent');
const UXMetrics = require('../models/UXMetrics');

const startSession = async ({ userId, isNewUser, initialUiMode, themePreference, deviceInfo }) => {
    const sessionToken = uuidv4();
    const session = await ResearchSession.create({
        userId: userId || null,
        sessionToken,
        startTime: new Date(),
        isNewUser: isNewUser ?? null,
        initialUiMode: initialUiMode || 'СТАНДАРТ',
        themePreference: themePreference || 'dark',
        deviceInfo: deviceInfo || {},
        status: 'active'
    });
    return { sessionId: session.id, sessionToken: session.sessionToken };
};

const endSession = async (sessionToken, { exportedJson } = {}) => {
    const session = await ResearchSession.findOne({ where: { sessionToken } });
    if (!session) throw new Error('Сесію не знайдено');

    const endTime = new Date();
    const durationSeconds = (endTime - session.startTime) / 1000;

    await session.update({
        endTime,
        durationSeconds,
        status: 'completed',
        exportedJson: exportedJson ? JSON.stringify(exportedJson) : null
    });
    return session;
};

const findByToken = async (sessionToken) => {
    return ResearchSession.findOne({ where: { sessionToken, status: 'active' } });
};

const getSessions = async ({ page = 1, limit = 20, status } = {}) => {
    const where = status ? { status } : {};
    const offset = (page - 1) * limit;
    const { rows, count } = await ResearchSession.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset,
        order: [['startTime', 'DESC']],
        include: [
            {
                model: UXMetrics,
                attributes: ['uxScore', 'cognitiveLoad', 'uiModeAtTime'],
                limit: 1,
                order: [['tickIndex', 'DESC']]
            }
        ]
    });
    return { sessions: rows, total: count, page, limit };
};

const getSessionDetail = async (sessionId) => {
    const session = await ResearchSession.findByPk(sessionId, {
        include: [
            { model: UIAdaptation, order: [['timestamp', 'ASC']] },
            { model: UXMetrics, order: [['tickIndex', 'ASC']] },
            { model: TelemetryEvent, order: [['timestamp', 'ASC']], limit: 500 }
        ]
    });
    if (!session) throw new Error('Сесію не знайдено');
    return session;
};

const getStats = async () => {
    const seq = require('sequelize');
    const fn = seq.fn;
    const col = seq.col;

    const totalSessions = await ResearchSession.count();
    const completedSessions = await ResearchSession.count({ where: { status: 'completed' } });

    const modeStats = await UXMetrics.findAll({
        attributes: [
            'uiModeAtTime',
            [fn('AVG', col('uxScore')), 'avgUxScore'],
            [fn('AVG', col('cognitiveLoad')), 'avgCognitiveLoad'],
            [fn('AVG', col('hesitationTime')), 'avgHesitationTime'],
            [fn('AVG', col('pathEfficiency')), 'avgPathEfficiency'],
            [fn('AVG', col('errorRate')), 'avgErrorRate'],
            [fn('AVG', col('reward')), 'avgReward'],
            [fn('COUNT', col('id')), 'recordCount']
        ],
        group: ['uiModeAtTime']
    });

    const themeStats = await UXMetrics.findAll({
        attributes: [
            'themeAtTime',
            [fn('AVG', col('uxScore')), 'avgUxScore'],
            [fn('AVG', col('effectiveness')), 'avgEffectiveness'],
            [fn('AVG', col('efficiency')), 'avgEfficiency'],
            [fn('AVG', col('cognitiveLoad')), 'avgCognitiveLoad'],
            [fn('AVG', col('hesitationTime')), 'avgHesitationTime'],
            [fn('AVG', col('pathEfficiency')), 'avgPathEfficiency'],
            [fn('AVG', col('errorRate')), 'avgErrorRate'],
            [fn('AVG', col('reward')), 'avgReward'],
            [fn('COUNT', col('id')), 'recordCount']
        ],
        group: ['themeAtTime']
    });

    const adaptationStats = await UIAdaptation.findAll({
        attributes: [
            'trigger',
            'toMode',
            [fn('COUNT', col('id')), 'count']
        ],
        group: ['trigger', 'toMode']
    });

    const avgDuration = await ResearchSession.findOne({
        attributes: [[fn('AVG', col('durationSeconds')), 'avg']],
        where: { status: 'completed' }
    });

    return {
        totalSessions,
        completedSessions,
        completionRate: totalSessions > 0 ? ((completedSessions / totalSessions) * 100).toFixed(1) + '%' : '0%',
        avgDurationSeconds: avgDuration?.dataValues?.avg?.toFixed(1) || 0,
        modeComparison: modeStats,
        themeComparison: themeStats,
        adaptationStats: adaptationStats
    };
};

module.exports = { startSession, endSession, findByToken, getSessions, getSessionDetail, getStats };
