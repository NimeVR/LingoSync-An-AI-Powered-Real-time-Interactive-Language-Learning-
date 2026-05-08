const mongoose = require('mongoose');

const friendSessionSchema = new mongoose.Schema({
  user1: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user2: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  language: { type: String, enum: ['en', 'de'], required: true },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  transcript: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      text: { type: String },
      translation: { type: String },
      score: { type: Number, default: 0 },
      timestamp: { type: Date, default: Date.now },
    },
  ],
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
});

module.exports = mongoose.model('FriendSession', friendSessionSchema);
