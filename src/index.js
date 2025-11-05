// C:\Projects\haak\src\index.js
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const authRouter = require('./routes/auth');
app.use('/api/auth', authRouter);

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

// mount routes
const ordersRouter = require('./routes/orders');
const menusRouter = require('./routes/menus');
app.use('/api/orders', ordersRouter);
app.use('/api/menus', menusRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
