// C:\Projects\haak\src\routes\order-links.js
const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET /api/order-links/admin/:token
router.get('/admin/:token', async (req, res) => {
  const order = await prisma.order.findFirst({ where: { unique_admin_link: req.params.token }, include: { items: true }});
  if (!order) return res.status(404).json({ error: 'not found' });
  res.json({ order });
});

// GET /api/order-links/team/:token
router.get('/team/:token', async (req, res) => {
  const order = await prisma.order.findFirst({ where: { unique_team_link: req.params.token }, include: { items: true }});
  if (!order) return res.status(404).json({ error: 'not found' });
  res.json({ order });
});

module.exports = router;
