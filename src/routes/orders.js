// C:\Projects\haak\src\routes\orders.js
const express = require('express');
const router = express.Router();

// placeholder; real DB wired up in Phase 2
router.post('/', async (req, res) => {
  // later: validate body, create Order, generate links, send email
  res.status(201).json({ message: 'Order created (placeholder)' });
});

module.exports = router;
