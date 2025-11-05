const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const http = require('http');
const { startLocker } = require('./workers/locker');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

const ordersRouter = require('./routes/orders');
const menusRouter = require('./routes/menus');
const orderItemsRouter = require('./routes/order-items');
const authRouter = require('./routes/auth');
const orderSummaryRouter = require('./routes/order-summary');

app.use('/api/orders', ordersRouter);
app.use('/api/menus', menusRouter);
app.use('/api', orderItemsRouter);
app.use('/api/auth', authRouter);
app.use('/api', orderSummaryRouter);

const server = http.createServer(app);

// socket.io
const { Server } = require('socket.io');
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);
global.__io__ = io;

// rooms per orderId for targeted broadcasts
io.on('connection', (socket) => {
  socket.on('order:join', ({ orderId }) => {
    if (orderId) socket.join(orderId);
  });
  socket.on('disconnect', () => {});
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));

startLocker();
