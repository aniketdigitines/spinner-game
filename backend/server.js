require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const http = require('http');
const fileUpload = require('express-fileupload');
const path = require('path');
const dns = require('dns');

const connectDB = require('./config/db');
const { startGameLoop, handleConnection } = require('./services/gameService');

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 9090;

// Middleware
app.use(cors()); // Allow all origins for now
app.use(bodyParser.json());
app.use(fileUpload());

// Serve static files
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));
app.use('/storage', express.static('storage'));

// Routes
app.get('/images/:imageName', (req, res) => {
  const imageName = req.params.imageName;
  res.sendFile(path.join(publicPath, imageName));
});

app.use('/api/users', require('./routes/users'));
app.use('/api/bids', require('./routes/bids'));
app.use('/api', require('./routes/wallet'));
app.use('/api', require('./routes/withdrawls'));
app.use('/api', require('./routes/admin'));

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Fix for some environments
dns.setServers(['8.8.8.8', '8.8.4.4']);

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
