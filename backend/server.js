const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',  // Allow all origins (local network devices on same WiFi)
    methods: ['GET', 'POST'],
    credentials: false
  },
});

// Middleware
app.use(cors({
  origin: '*',  // Allow all origins (local network devices on same WiFi)
  credentials: false
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/user', require('./routes/user'));
app.use('/api/modules', require('./routes/modules'));
app.use('/api/nlp', require('./routes/nlp'));

// Socket.io Handlers
require('./sockets/friendSocket')(io);

// Basic health check
app.get('/', (req, res) => {
  res.send('AI Language Learning API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('NOTE: To enable microphone on other laptops, please use the Chrome Flag workaround.');
});
