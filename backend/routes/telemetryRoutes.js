const express = require('express');
const router = express.Router();
const { postEvent, postMetrics, postAdaptation, postBatch } = require('../controllers/telemetryController');
const verifySession = require('../middlewares/sessionMiddleware');

router.post('/event', verifySession, postEvent);
router.post('/metrics', verifySession, postMetrics);
router.post('/adaptation', verifySession, postAdaptation);
router.post('/batch', verifySession, postBatch);

module.exports = router;
