const express = require('express');
const router = express.Router();
const { startSession, endSession, getSessions, getSessionDetail } = require('../controllers/sessionController');
const verifyToken = require('../middlewares/authMiddleware');

router.post('/start', startSession);

router.patch('/:token/end', endSession);

router.get('/', verifyToken(['researcher']), getSessions);
router.get('/:id', verifyToken(['researcher']), getSessionDetail);

module.exports = router;
