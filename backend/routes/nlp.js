const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { translateText, evaluateText } = require('../controllers/nlpController');

router.post('/translate', protect, translateText);
router.post('/evaluate', protect, evaluateText);

module.exports = router;
