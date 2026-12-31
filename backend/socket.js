const { Server } = require('socket.io');

let ioInstance = null;

const initSocket = (server) => {
  if (ioInstance) {
    return ioInstance;
  }

  ioInstance = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || origin === process.env.FRONTEND_URL) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    console.log('✅ Socket connected:', socket.id);
    
    // User joins their personal room for targeted events
    socket.on('user:init', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        console.log(`📍 User ${userId} joined personal room`);
      }
    });

    // Admin joins admin room for dashboard updates
    socket.on('admin:init', () => {
      socket.join('admin:dashboard');
      console.log(`👨‍💼 Admin connected to dashboard room`);
    });

    // User logs out event
    socket.on('user:logout', (userId) => {
      ioInstance.to(`user:${userId}`).emit('user:logoutEvent', {
        userId: userId,
        timestamp: new Date().toISOString()
      });
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected:', socket.id);
    });
  });

  return ioInstance;
};

const getIo = () => {
  if (!ioInstance) {
    throw new Error('Socket.io not initialized');
  }
  return ioInstance;
};

module.exports = {
  initSocket,
  getIo,
};
