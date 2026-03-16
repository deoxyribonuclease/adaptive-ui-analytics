const sessionService = require('../services/sessionService');

const verifySession = async (req, res, next) => {
    const sessionToken = req.header('X-Session-Token');

    if (!sessionToken) {
        return res.status(401).json({ error: 'X-Session-Token header відсутній' });
    }

    try {
        const session = await sessionService.findByToken(sessionToken);

        if (!session) {
            return res.status(404).json({ error: 'Сесію не знайдено або вона вже завершена' });
        }

        req.session = session;
        req.sessionId = session.id;
        next();
    } catch (err) {
        return res.status(500).json({ error: 'Помилка перевірки сесії' });
    }
};

module.exports = verifySession;
