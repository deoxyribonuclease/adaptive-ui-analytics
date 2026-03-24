const sessionService = require('../services/sessionService');

const startSession = async (req, res) => {
    const { isNewUser, initialUiMode, themePreference, deviceInfo } = req.body;
    const userId = req.user?.id || null;

    try {
        const result = await sessionService.startSession({
            userId,
            isNewUser,
            initialUiMode,
            themePreference,
            deviceInfo
        });
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const endSession = async (req, res) => {
    const { token } = req.params;
    const { exportedJson } = req.body;
    try {
        const session = await sessionService.endSession(token, { exportedJson });
        res.json({ message: 'Сесію завершено', sessionId: session.id, durationSeconds: session.durationSeconds });
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

const getSessions = async (req, res) => {
    const { page, limit, status } = req.query;
    try {
        const result = await sessionService.getSessions({ page, limit, status });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getSessionDetail = async (req, res) => {
    const { id } = req.params;
    try {
        const session = await sessionService.getSessionDetail(parseInt(id));
        res.json(session);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

module.exports = { startSession, endSession, getSessions, getSessionDetail };
