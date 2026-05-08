const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const FriendSession = require('../models/FriendSession');
const { translate } = require('../nlp/modelLoader');
const evaluate = require('../nlp/evaluate');

// In-memory store for active sessions and queue
const activeSessions = new Map();
const waitingQueue = new Map(); // language -> [{userId, username, socketId}]

const CONVERSATION_TOPICS = [
  "Hobbies and interests",
  "Travel experiences",
  "Favorite food and cooking",
  "Technology in daily life",
  "Movies and music",
  "Plans for the weekend"
];

module.exports = (io) => {
  const friendNamespace = io.of('/friends');

  friendNamespace.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Auth token missing'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  friendNamespace.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (user: ${socket.userId})`);

    socket.on('join-queue', ({ userId, username, language }) => {
      socket.username = username;
      console.log(`User ${username} joined queue for ${language}`);
      
      let queue = waitingQueue.get(language) || [];
      
      if (queue.length > 0) {
        // MATCH FOUND
        const partner = queue.shift();
        waitingQueue.set(language, queue);

        const sessionId = uuidv4();
        const topic = CONVERSATION_TOPICS[Math.floor(Math.random() * CONVERSATION_TOPICS.length)];
        
        const sessionData = {
          sessionId,
          user1: { userId, username, socketId: socket.id, totalScore: 0 },
          user2: { userId: partner.userId, username: partner.username, socketId: partner.socketId, totalScore: 0 },
          topic,
          language,
          turnIndex: 0,
          maxTurns: 6,
          transcript: []
        };

        activeSessions.set(sessionId, sessionData);
        socket.join(sessionId);
        const partnerSocket = friendNamespace.sockets.get(partner.socketId);
        if (partnerSocket) partnerSocket.join(sessionId);

        // Notify both - Host (current socket) starts first
        socket.emit('matched', {
          sessionId, topic, language, partnerName: partner.username, yourTurn: true
        });

        friendNamespace.to(partner.socketId).emit('matched', {
          sessionId, topic, language, partnerName: username, yourTurn: false
        });
        
        console.log(`[MATCH] ${username} vs ${partner.username} - Match Started!`);
      } else {
        // WAIT IN QUEUE
        queue.push({ userId, username, socketId: socket.id });
        waitingQueue.set(language, queue);
        socket.emit('waiting');
      }
    });

    socket.on('speak-turn', async ({ sessionId, text, userId }) => {
      const session = activeSessions.get(sessionId);
      if (!session) return;

      const currentUser = userId === session.user1.userId ? session.user1 : session.user2;
      const partner = userId === session.user1.userId ? session.user2 : session.user1;

      // 1. Translate
      let translation = "";
      try {
        const source = session.language;
        const target = session.language === 'de' ? 'en' : 'de';
        const transResult = await translate(text, source, target);
        translation = transResult.translated;
      } catch (err) {
        console.error('Translation error:', err);
      }

      // 2. Evaluate
      let score = 0;
      let feedback = "";
      try {
        const evalResult = await evaluate(text, session.language, session.topic);
        score = evalResult.score;
        feedback = evalResult.feedback;
        currentUser.totalScore += score;
      } catch (err) {
        console.error('Evaluation error:', err);
      }

      // 3. Broadcast message with BOTH languages
      friendNamespace.to(sessionId).emit('message-received', {
        text,
        translation,
        username: currentUser.username,
        userId: userId,
        score: score,
        feedback: feedback
      });

      session.turnIndex++;

      // 4. Check if finished
      if (session.turnIndex >= session.maxTurns) {
        const winner = session.user1.totalScore > session.user2.totalScore 
          ? session.user1.username 
          : (session.user2.totalScore > session.user1.totalScore ? session.user2.username : 'Draw');

        friendNamespace.to(sessionId).emit('match-ended', {
          winner,
          scores: {
            [session.user1.username]: session.user1.totalScore,
            [session.user2.username]: session.user2.totalScore
          }
        });

        // Save to DB
        try {
          await new FriendSession({
            user1: session.user1.userId,
            user2: session.user2.userId,
            topic: session.topic,
            language: session.language,
            transcript: session.transcript,
            winner,
            scores: {
              [session.user1.userId]: session.user1.totalScore,
              [session.user2.userId]: session.user2.totalScore
            }
          }).save();
        } catch (err) { console.error('DB Save error:', err); }

        activeSessions.delete(sessionId);
      } else {
        // NEXT TURN
        friendNamespace.to(partner.socketId).emit('your-turn');
      }
    });

    socket.on('leave-session', ({ sessionId }) => {
      const session = activeSessions.get(sessionId);
      if (session) {
        friendNamespace.to(sessionId).emit('session-ended');
        activeSessions.delete(sessionId);
      }
    });

    socket.on('disconnect', () => {
      // Cleanup queue
      for (const [lang, queue] of waitingQueue.entries()) {
        const idx = queue.findIndex(u => u.socketId === socket.id);
        if (idx !== -1) {
          queue.splice(idx, 1);
          break;
        }
      }
      // Cleanup active sessions
      for (const [id, session] of activeSessions.entries()) {
        if (session.user1.socketId === socket.id || session.user2.socketId === socket.id) {
          friendNamespace.to(id).emit('session-ended');
          activeSessions.delete(id);
          break;
        }
      }
    });
  });
};
