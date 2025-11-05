// C:\Projects\haak\src\routes\orders.js
const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const crypto = require('crypto');
const { z } = require('zod');

// --- helpers ---
function genLink() {
  return crypto.randomBytes(16).toString('hex');
}

// --- validation (inline, minimal) ---
const createOrderBody = z.object({
  restaurantId: z.string().min(1),
  customer_details: z.any().optional(),
  delivery_info: z.any().optional(),
});

// --- routes ---

// health for this router
router.get('/_ping', (_req, res) => res.json({ ok: true, scope: 'orders' }));

// GET /api/orders/:id  -> fetch an order (with items)
router.get('/:id', async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { id: req.params.id },
    include: { items: true },
  });
  if (!order) return res.status(404).json({ error: 'order_not_found' });
  res.json({ order });
});

// POST /api/orders  -> create order
router.post('/', async (req, res) => {
  const parsed = createOrderBody.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'validation_failed', details: parsed.error.flatten() });
  }
  const { restaurantId, customer_details, delivery_info } = parsed.data;

  const order = await prisma.order.create({
    data: {
      restaurantId,
      customer_details: customer_details || {},
      delivery_info: delivery_info || {},
      unique_admin_link: genLink(),
      unique_team_link: genLink(),
    },
  });

  res.status(201).json({ order });
});

module.exports = router;
