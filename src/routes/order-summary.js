const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET /api/orders/:orderId/summary
router.get('/orders/:orderId/summary', async (req, res) => {
  const { orderId } = req.params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { menuItem: true } }
    }
  });
  if (!order) return res.status(404).json({ error: 'order_not_found' });

  const totals = order.items.reduce((acc, it) => {
    const price = Number(it.menuItem?.price ?? 0);
    acc.count += 1;
    acc.total += price;
    return acc;
  }, { count: 0, total: 0 });

  res.json({ orderId, count: totals.count, total: Number(totals.total.toFixed(2)) });
});

module.exports = router;
