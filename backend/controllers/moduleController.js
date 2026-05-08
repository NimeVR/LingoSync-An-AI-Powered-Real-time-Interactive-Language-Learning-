const path = require('path');
const fs = require('fs');
const Score = require('../models/Score');

exports.getModuleExercises = async (req, res) => {
  try {
    const { type } = req.params;
    const { lang } = req.query; // 'en' or 'de'
    
    if (!['vocabulary', 'words', 'sentence', 'scenario'].includes(type)) {
      return res.status(400).json({ error: 'Invalid module type' });
    }

    const language = lang === 'de' ? 'de' : 'en';
    const filePath = path.join(__dirname, '..', 'data', `${type}_${language}.json`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Exercise data not found' });
    }

    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching exercises' });
  }
};

exports.submitResult = async (req, res) => {
  try {
    const { moduleType, language, points } = req.body;

    const score = new Score({
      userId: req.user.id,
      moduleType,
      language,
      points
    });

    await score.save();
    res.json({ message: 'Result submitted successfully', score });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error submitting result' });
  }
};
