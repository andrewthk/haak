// C:\Projects\haak\src\index.js
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const authRouter = require('./routes/auth');
const app = express();
const linkRouter = require('./routes/order-links');
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use('/api/auth', authRouter);
app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/order-links', linkRouter);

// mount routes
const ordersRouter = require('./routes/orders');
const menusRouter = require('./routes/menus');
app.use('/api/orders', ordersRouter);
app.use('/api/menus', menusRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
