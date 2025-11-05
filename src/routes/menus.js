// C:\Projects\haak\src\routes\menus.js
const express = require('express');
const router = express.Router();

// placeholder; Prisma read comes later
router.get('/', async (_req, res) => {
  res.json({ items: [] });
});

module.exports = router;
