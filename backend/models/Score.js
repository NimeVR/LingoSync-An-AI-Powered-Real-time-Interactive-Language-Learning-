const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  moduleType: {
    type: String,
    enum: ['vocabulary', 'words', 'sentence', 'scenario'],
    required: true,
  },
  language: {
    type: String,
    enum: ['en', 'de'],
    required: true,
  },
  points: {
    type: Number,
    required: true,
    default: 0,
  },
  earnedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Score', scoreSchema);
