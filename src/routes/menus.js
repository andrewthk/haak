const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET /api/menus?restaurantId=...
router.get('/', async (req, res) => {
  const restaurantId = req.query.restaurantId;
  if (!restaurantId) return res.status(400).json({ error: 'restaurantId is required' });

  const items = await prisma.menuItem.findMany({
    where: { restaurantId, active_status: true },
    orderBy: { name: 'asc' }
  });

  res.json({ items });
});

module.exports = router;
