const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getProfile, getScore } = require('../controllers/userController');

router.get('/profile', protect, getProfile);
router.get('/score', protect, getScore);

module.exports = router;
