const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getModuleExercises, submitResult } = require('../controllers/moduleController');

router.get('/:type', protect, getModuleExercises);
router.post('/submit', protect, submitResult);

module.exports = router;
