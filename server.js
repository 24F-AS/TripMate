require('dotenv').config();
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const tripRoutes = require('./routes/tripRoutes');
const singleTripRoutes = require('./routes/singleTripRoutes');
const exploreRoutes = require('./routes/exploreRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});
app.set('io', io);

const uploadsDir = path.join(process.cwd(), 'uploads');
const avatarDir = path.join(uploadsDir, 'avatars');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir, { recursive: true });

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

connectDB();

app.use('/api/users', userRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/trip', singleTripRoutes);
app.use('/api/explore', exploreRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/messages', messageRoutes);

app.get('/', (req, res) =>
  res.json({ success: true, message: '🌍 TripMate API is running', data: null })
);

app.use((req, res) =>
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    data: null,
  })
);

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: Object.values(err.errors)
        .map((e) => e.message)
        .join(', '),
      data: null,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
      data: null,
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    data: null,
  });
});

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('join_room', ({ userId1, userId2, room }) => {
    const roomName =
      room ||
      [String(userId1 || ''), String(userId2 || '')]
        .filter(Boolean)
        .sort()
        .join('_');

    if (roomName) {
      socket.join(roomName);
    }
  });

  // Live location and SOS events are room-scoped to accepted match pairs.
  socket.on('location_update', (payload) => {
    if (payload?.room) {
      socket.to(payload.room).emit('location_update', payload);
    }
  });

  socket.on('sos_alert', (payload) => {
    if (payload?.room) {
      socket.to(payload.room).emit('sos_alert', payload);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = { app, io, httpServer };
