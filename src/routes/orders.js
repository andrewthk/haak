const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const crypto = require('crypto');

function genLink() {
  return crypto.randomBytes(16).toString('hex');
}

// POST /api/orders
// expected body: { restaurantId, customer_details, delivery_info }
router.post('/', async (req, res) => {
  const { restaurantId, customer_details, delivery_info } = req.body || {};
  if (!restaurantId) return res.status(400).json({ error: 'restaurantId is required' });

  const order = await prisma.order.create({
    data: {
      restaurantId,
      customer_details: customer_details || {},
      delivery_info: delivery_info || {},
      unique_admin_link: genLink(),
      unique_team_link: genLink()
    },
  });

  res.status(201).json({ order });
});

module.exports = router;
