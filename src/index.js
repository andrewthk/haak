const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

const ordersRouter = require('./routes/orders');
const menusRouter = require('./routes/menus');
const orderItemsRouter = require('./routes/order-items');
const authRouter = require('./routes/auth');
const { startLocker } = require('./workers/locker');

app.use('/api/orders', ordersRouter);
app.use('/api/menus', menusRouter);
app.use('/api', orderItemsRouter);    // note: this file includes /orders/:id/items etc
app.use('/api/auth', authRouter);

const PORT = process.env.PORT || 3000;

// (socket.io will be added in Phase 9; for now a plain server:)
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
startLocker();
