const User = require('../models/User');
const Score = require('../models/Score');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching profile' });
  }
};

exports.getScore = async (req, res) => {
  try {
    const scores = await Score.find({ userId: req.user.id });
    
    const totalPoints = scores.reduce((acc, curr) => acc + curr.points, 0);
    
    const breakdown = {
      vocabulary: 0,
      words: 0,
      sentence: 0,
      scenario: 0
    };

    scores.forEach(score => {
      if (breakdown[score.moduleType] !== undefined) {
        breakdown[score.moduleType] += score.points;
      }
    });

    res.json({
      total: totalPoints,
      breakdown
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching score' });
  }
};
