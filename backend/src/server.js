require('mandatoryenv').load(['PORT']);
const { PORT } = process.env;

const app = require('./app');
const socketIo = require('socket.io');

const server = app.listen(
  PORT,
  () => console.info('Server listening on port', PORT)
);

const io = socketIo(server, {
  cors: {
    origin: [
      'http://localhost:5173',
      'http://localhost:4173',
      process.env.FRONTEND_URL
    ].filter(Boolean)
  }
});

const connectedUsers = [];

io.on('connection', (socket) => {
  socket.on('connected user', (data) => {
    console.info('User connected:', data);
    if (!connectedUsers.includes(data)) connectedUsers.push(data);
    socket.broadcast.emit('connected users changed', connectedUsers);
  });
  socket.on('disconnected user', (data) => {
    console.info('User disconnected:', data);
    const index = connectedUsers.indexOf(data);
    if (index > -1) connectedUsers.splice(index, 1);
    socket.broadcast.emit('connected users changed', connectedUsers);
  });
  socket.on('disconnect', () => {
    socket.broadcast.emit('connected users changed', connectedUsers);
  });
  socket.on('get connected users', () => {
    socket.emit('connected users list', connectedUsers);
  });
  socket.on('Message sent', (data) => {
    socket.broadcast.emit('new message', data);
  });
  socket.on('group added', (data) => {
    socket.broadcast.emit('new group', data);
  });
  socket.on('group deleted', (data) => {
    socket.broadcast.emit('group removed', data);
  });
  socket.on('members change', (data) => {
    socket.broadcast.emit('new member list', data);
  });
});
