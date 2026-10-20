const sessionService = require('../services/sessionService');
const telemetryService = require('../services/telemetryService');
const ResearchSession = require('../models/ResearchSession');

let currentAdaptationConfig = {
    focus: true,
    scale: true,
    highlight: true,
    sort: true,
    updatedAt: Date.now()
};

let sseClients = [];

const broadcastAdaptationConfig = () => {
    const payload = `data: ${JSON.stringify(currentAdaptationConfig)}\n\n`;
    sseClients.forEach(client => {
        try {
            client.write(payload);
        } catch (e) {
        }
    });
};

const getAdaptationConfig = (req, res) => {
    res.json(currentAdaptationConfig);
};

const updateAdaptationConfig = (req, res) => {
    const updates = req.body;
    currentAdaptationConfig = {
        ...currentAdaptationConfig,
        ...updates,
        updatedAt: Date.now()
    };
    broadcastAdaptationConfig();
    res.json({ message: 'Конфігурацію адаптацій оновлено', config: currentAdaptationConfig });
};

const streamAdaptationConfig = (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write(`data: ${JSON.stringify(currentAdaptationConfig)}\n\n`);

    sseClients.push(res);

    req.on('close', () => {
        sseClients = sseClients.filter(c => c !== res);
    });
};

const getStats = async (req, res) => {
    try {
        const stats = await sessionService.getStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const exportSession = async (req, res) => {
    const { id } = req.params;
    try {
        const session = await ResearchSession.findByPk(parseInt(id));
        if (!session) return res.status(404).json({ error: 'Сесію не знайдено' });

        const { events, metrics, adaptations } = await telemetryService.exportSession(parseInt(id));

        const report = {
            session: {
                id: session.id,
                sessionToken: session.sessionToken,
                startTime: session.startTime,
                endTime: session.endTime,
                durationSeconds: session.durationSeconds,
                isNewUser: session.isNewUser,
                initialUiMode: session.initialUiMode,
                themePreference: session.themePreference,
                deviceInfo: session.deviceInfo,
                status: session.status
            },
            summary: {
                totalEvents: events.length,
                totalMetricSnapshots: metrics.length,
                totalAdaptations: adaptations.length,
                avgUxScore: metrics.length > 0
                    ? (metrics.reduce((s, m) => s + (m.uxScore || 0), 0) / metrics.length).toFixed(2)
                    : null,
                avgCognitiveLoad: metrics.length > 0
                    ? (metrics.reduce((s, m) => s + (m.cognitiveLoad || 0), 0) / metrics.length).toFixed(4)
                    : null
            },
            adaptations,
            metrics,
            events,
            exportedJson: session.exportedJson ? JSON.parse(session.exportedJson) : null
        };

        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const exportCsv = async (req, res) => {
    const { from, to } = req.query;
    const { Op } = require('sequelize');
    const UXMetrics = require('../models/UXMetrics');

    try {
        const where = {};
        if (from || to) {
            where.timestamp = {};
            if (from) where.timestamp[Op.gte] = new Date(from);
            if (to) where.timestamp[Op.lte] = new Date(to);
        }

        const allMetrics = await UXMetrics.findAll({
            where,
            order: [['sessionId', 'ASC'], ['tickIndex', 'ASC']],
            include: [{
                model: ResearchSession,
                attributes: ['isNewUser', 'initialUiMode', 'themePreference', 'status', 'sessionToken']
            }]
        });

        const headers = [
            'sessionId', 'sessionToken', 'isNewUser', 'initialUiMode', 'sessionTheme', 'sessionStatus',
            'tickIndex', 'timestamp', 'uiModeAtTime', 'themeAtTime',
            'hesitationTime', 'errorRate', 'pathEfficiency', 'cognitiveLoad',
            'reward', 'effectiveness', 'efficiency', 'satisfaction', 'uxScore',
            'predictedSuccess', 'stressLevel', 'focusStatus'
        ];

        const rows = allMetrics.map(m => {
            const s = m.ResearchSession || {};
            return [
                m.sessionId,
                s.sessionToken || '',
                s.isNewUser === true ? 'new' : s.isNewUser === false ? 'experienced' : '',
                s.initialUiMode || '',
                s.themePreference || '',
                s.status || '',
                m.tickIndex,
                m.timestamp ? new Date(m.timestamp).toISOString() : '',
                m.uiModeAtTime || '',
                m.themeAtTime || '',
                m.hesitationTime ?? '',
                m.errorRate ?? '',
                m.pathEfficiency ?? '',
                m.cognitiveLoad ?? '',
                m.reward ?? '',
                m.effectiveness ?? '',
                m.efficiency ?? '',
                m.satisfaction ?? '',
                m.uxScore ?? '',
                m.predictedSuccess ?? '',
                m.stressLevel ?? '',
                m.focusStatus || ''
            ].join(',');
        });

        const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="ux_metrics_export.csv"');
        res.send(Buffer.from(csv, 'utf8'));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const exportAll = async (req, res) => {
    const UXMetrics = require('../models/UXMetrics');
    const UIAdaptation = require('../models/UIAdaptation');
    const TelemetryEvent = require('../models/TelemetryEvent');
    const seq = require('sequelize');
    const fn = seq.fn;
    const col = seq.col;

    try {
        const sessions = await ResearchSession.findAll({
            order: [['id', 'ASC']],
            raw: true
        });

        const sessionAgg = await UXMetrics.findAll({
            attributes: [
                'sessionId',
                [fn('AVG', col('uxScore')), 'avgUxScore'],
                [fn('AVG', col('cognitiveLoad')), 'avgCognitiveLoad'],
                [fn('AVG', col('hesitationTime')), 'avgHesitationTime'],
                [fn('AVG', col('pathEfficiency')), 'avgPathEfficiency'],
                [fn('AVG', col('errorRate')), 'avgErrorRate'],
                [fn('AVG', col('reward')), 'avgReward'],
                [fn('AVG', col('effectiveness')), 'avgEffectiveness'],
                [fn('AVG', col('efficiency')), 'avgEfficiency'],
                [fn('AVG', col('satisfaction')), 'avgSatisfaction'],
                [fn('COUNT', col('id')), 'tickCount']
            ],
            group: ['sessionId'],
            raw: true
        });

        const aggMap = {};
        sessionAgg.forEach(a => { aggMap[a.sessionId] = a; });

        const sessionsWithMetrics = sessions.map(s => ({
            id: s.id,
            sessionToken: s.sessionToken,
            isNewUser: s.isNewUser,
            initialUiMode: s.initialUiMode,
            themePreference: s.themePreference,
            status: s.status,
            startTime: s.startTime,
            endTime: s.endTime,
            durationSeconds: s.durationSeconds,
            deviceInfo: typeof s.deviceInfo === 'string' ? JSON.parse(s.deviceInfo) : s.deviceInfo,
            metrics: aggMap[s.id] || null
        }));

        const modeComparison = await UXMetrics.findAll({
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
            group: ['uiModeAtTime'],
            raw: true
        });

        const themeComparison = await UXMetrics.findAll({
            attributes: [
                'themeAtTime',
                [fn('AVG', col('uxScore')), 'avgUxScore'],
                [fn('AVG', col('cognitiveLoad')), 'avgCognitiveLoad'],
                [fn('AVG', col('hesitationTime')), 'avgHesitationTime'],
                [fn('AVG', col('pathEfficiency')), 'avgPathEfficiency'],
                [fn('AVG', col('errorRate')), 'avgErrorRate'],
                [fn('AVG', col('effectiveness')), 'avgEffectiveness'],
                [fn('AVG', col('efficiency')), 'avgEfficiency'],
                [fn('COUNT', col('id')), 'recordCount']
            ],
            group: ['themeAtTime'],
            raw: true
        });

        const adaptations = await UIAdaptation.findAll({
            order: [['sessionId', 'ASC'], ['timestamp', 'ASC']],
            raw: true
        });

        const totalSessions = sessions.length;
        const completedSessions = sessions.filter(s => s.status === 'completed').length;
        const totalMetrics = await UXMetrics.count();
        const totalAdaptations = adaptations.length;
        const totalEvents = await TelemetryEvent.count();

        const report = {
            exportedAt: new Date().toISOString(),
            summary: {
                totalSessions,
                completedSessions,
                completionRate: totalSessions > 0 ? ((completedSessions / totalSessions) * 100).toFixed(1) + '%' : '0%',
                totalMetricSnapshots: totalMetrics,
                totalAdaptations,
                totalTelemetryEvents: totalEvents
            },
            modeComparison,
            themeComparison,
            sessions: sessionsWithMetrics,
            adaptations
        };

        res.setHeader('Content-Disposition', 'attachment; filename="research_export_all.json"');
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const renameRespondent = async (req, res) => {
    try {
        const { id } = req.params;
        const { respondent } = req.body;
        if (!respondent || typeof respondent !== 'string' || respondent.trim().length === 0) {
            return res.status(400).json({ error: 'Поле respondent не може бути порожнім' });
        }
        const session = await ResearchSession.findByPk(Number(id));
        if (!session) {
            return res.status(404).json({ error: 'Сесію не знайдено' });
        }
        const updatedDeviceInfo = { ...(session.deviceInfo || {}), respondent: respondent.trim() };
        await session.update({ deviceInfo: updatedDeviceInfo });
        res.json({ message: 'Ім\'я респондента оновлено', respondent: respondent.trim(), sessionId: Number(id) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const terminateSession = async (req, res) => {
    try {
        const { id } = req.params;
        const session = await ResearchSession.findByPk(Number(id));
        if (!session) return res.status(404).json({ error: 'Сесію не знайдено' });

        if (session.status !== 'active') {
            return res.status(400).json({ error: 'Сесія вже не є активною' });
        }

        const endTime = new Date();
        const durationSeconds = (endTime - new Date(session.startTime)) / 1000;

        await session.update({
            status: 'abandoned',
            endTime,
            durationSeconds
        });

        res.json({ message: 'Сесію примусово завершено', session });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteSession = async (req, res) => {
    try {
        const { id } = req.params;
        const session = await ResearchSession.findByPk(Number(id));
        if (!session) return res.status(404).json({ error: 'Сесію не знайдено' });

        const TelemetryEvent = require('../models/TelemetryEvent');
        const UXMetrics = require('../models/UXMetrics');
        const UIAdaptation = require('../models/UIAdaptation');

        await TelemetryEvent.destroy({ where: { sessionId: session.id } });
        await UXMetrics.destroy({ where: { sessionId: session.id } });
        await UIAdaptation.destroy({ where: { sessionId: session.id } });
        await session.destroy();

        res.json({ message: 'Сесію та всі її дані успішно видалено', id: session.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getStats,
    exportSession,
    exportCsv,
    exportAll,
    renameRespondent,
    terminateSession,
    deleteSession,
    getAdaptationConfig,
    updateAdaptationConfig,
    streamAdaptationConfig
};
