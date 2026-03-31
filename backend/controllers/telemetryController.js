const telemetryService = require('../services/telemetryService');

const postEvent = async (req, res) => {
    try {
        const event = await telemetryService.saveEvent(req.sessionId, req.body);
        res.status(201).json({ id: event.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const postMetrics = async (req, res) => {
    try {
        const metrics = await telemetryService.saveMetrics(req.sessionId, req.body);
        res.status(201).json({ id: metrics.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const postAdaptation = async (req, res) => {
    try {
        const adaptation = await telemetryService.saveAdaptation(req.sessionId, req.body);
        res.status(201).json({ id: adaptation.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const postBatch = async (req, res) => {
    const { events, metrics, adaptations } = req.body;
    try {
        const results = await telemetryService.saveBatch(req.sessionId, { events, metrics, adaptations });
        res.status(201).json({ created: results });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { postEvent, postMetrics, postAdaptation, postBatch };
