require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const fileUpload = require('express-fileupload');
const path = require('path');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = require('./config/db');
const { startGameLoop, handleConnection } = require('./services/gameService');

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allow all origins for now
app.use(express.json());
app.use(fileUpload({ createParentPath: true })); // For handling file uploads

app.use(
  '/images',
  express.static(path.join(__dirname, 'public/uploads/images')),
);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/game', require('./routes/gameRoutes'));
app.use('/api/wallet', require('./routes/walletRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Create HTTP server & Socket.io
const server = http.createServer(app);
const io = require('socket.io')(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Start Game Logic
startGameLoop(io);

// Socket Connection
io.on('connection', (socket) => {
  handleConnection(socket);
});

// Start the server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
