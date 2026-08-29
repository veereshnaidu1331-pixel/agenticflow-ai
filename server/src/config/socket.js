const { Server } = require('socket.io');
const config = require('./env');

let io = null;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (
          !origin || 
          origin.startsWith('http://localhost:') || 
          origin.endsWith('.vercel.app') || 
          (config.clientUrl && origin === config.clientUrl.replace(/\/$/, ''))
        ) {
          return callback(null, true);
        }
        return callback(null, true); // Permissive fallback for WebSocket handshakes
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
    pingTimeout: 30000,
    pingInterval: 25000,
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Join specific execution room to receive agent streaming logs
    socket.on('join:execution', (executionId) => {
      if (executionId) {
        const room = `execution:${executionId}`;
        socket.join(room);
        console.log(`[Socket.IO] Socket ${socket.id} joined room ${room}`);
      }
    });

    socket.on('leave:execution', (executionId) => {
      if (executionId) {
        const room = `execution:${executionId}`;
        socket.leave(room);
        console.log(`[Socket.IO] Socket ${socket.id} left room ${room}`);
      }
    });

    // Join user notification room
    socket.on('join:user', (userId) => {
      if (userId) {
        const room = `user:${userId}`;
        socket.join(room);
      }
    });

    socket.on('disconnect', () => {
      // console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  if (!io) {
    console.warn('[Socket.IO] Socket instance requested before initialization');
  }
  return io;
}

/**
 * Emits an event to all clients watching a specific execution run
 */
function emitToExecution(executionId, event, data) {
  if (io && executionId) {
    io.to(`execution:${executionId}`).emit(event, {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }
}

/**
 * Emits an event directly to a user's active session
 */
function emitToUser(userId, event, data) {
  if (io && userId) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

module.exports = {
  initSocket,
  getIO,
  emitToExecution,
  emitToUser,
};
