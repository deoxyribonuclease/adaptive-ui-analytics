const express = require('express');
const router = express.Router();
const {
    getStats,
    exportSession,
    exportCsv,
    exportAll,
    getAdaptationConfig,
    updateAdaptationConfig,
    streamAdaptationConfig
} = require('../controllers/researchController');
const verifyToken = require('../middlewares/authMiddleware');

router.get('/adaptation-config', getAdaptationConfig);
router.get('/adaptation-stream', streamAdaptationConfig);
router.post('/adaptation-config', updateAdaptationConfig);

router.get('/stats', verifyToken(['researcher']), getStats);
router.get('/export/csv', verifyToken(['researcher']), exportCsv);
router.get('/export-all', verifyToken(['researcher']), exportAll);
router.get('/export/:id', verifyToken(['researcher']), exportSession);

module.exports = router;
