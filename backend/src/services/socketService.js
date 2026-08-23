const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CORS_ORIGIN || '*' },
  });

  // Authenticate socket connections with the same JWT used for REST
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = payload;
      next();
    } catch (err) {
      next(new Error('Unauthorized socket connection'));
    }
  });

  io.on('connection', (socket) => {
    // Students join a personal room so we can target them directly,
    // and a course room so they get roster-level pushes for their enrolled courses.
    socket.join(`user:${socket.user.id}`);
    socket.on('join-course', (courseId) => socket.join(`course:${courseId}`));
  });

  return io;
}

/**
 * Called by teacherController right after a roll call is committed to the DB.
 * Pushes updated per-student percentages within NFR-2's 1-second budget.
 */
function broadcastAttendanceUpdate(courseId, updates) {
  if (!io) return;
  // updates: [{ studentId, percentage, status }]
  updates.forEach((u) => {
    io.to(`user:${u.studentId}`).emit('attendance:update', u);
  });
  io.to(`course:${courseId}`).emit('roster:refreshed', { courseId, count: updates.length });
}

module.exports = { initSocket, broadcastAttendanceUpdate };
