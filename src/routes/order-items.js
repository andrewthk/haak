const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const { validate, z } = require('../lib/validate');

// POST /api/orders/:orderId/items
const addSchema = z.object({
  params: z.object({ orderId: z.string().min(1) }),
  body: z.object({
    menuItemId: z.string().min(1),
    person_name: z.string().optional(),
    modifier_selections: z.any().optional(),
    notes: z.string().optional(),
    created_by: z.string().optional(),
  }),
  query: z.object({}).passthrough()
});

router.post('/orders/:orderId/items', validate(addSchema), async (req, res) => {
  const { orderId } = req.valid.params;
  const { menuItemId, person_name, modifier_selections, notes, created_by } = req.valid.body;

  // guard: cannot add to locked orders
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return res.status(404).json({ error: 'order_not_found' });
  if (order.status === 'locked') return res.status(423).json({ error: 'order_locked' });

  const item = await prisma.orderItem.create({
    data: { orderId, menuItemId, person_name, modifier_selections, notes, created_by }
  });

  // emit websocket event if present (Phase 9)
  req.app.get('io')?.to(orderId).emit('order:item:created', { orderId, item });
  res.status(201).json({ item });
});

// PATCH /api/order-items/:id
const patchSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    person_name: z.string().optional(),
    modifier_selections: z.any().optional(),
    notes: z.string().optional(),
    created_by: z.string().optional(),
  }).refine(d => Object.keys(d).length > 0, 'no_changes'),
  query: z.object({}).passthrough()
});

router.patch('/order-items/:id', validate(patchSchema), async (req, res) => {
  const { id } = req.valid.params;
  // check lock via order relation
  const exists = await prisma.orderItem.findUnique({ where: { id }, include: { order: true } });
  if (!exists) return res.status(404).json({ error: 'item_not_found' });
  if (exists.order.status === 'locked') return res.status(423).json({ error: 'order_locked' });

  const item = await prisma.orderItem.update({ where: { id }, data: req.valid.body });
  req.app.get('io')?.to(exists.orderId).emit('order:item:updated', { orderId: exists.orderId, item });
  res.json({ item });
});

// DELETE /api/order-items/:id
router.delete('/order-items/:id', async (req, res) => {
  const { id } = req.params;
  const exists = await prisma.orderItem.findUnique({ where: { id }, include: { order: true } });
  if (!exists) return res.status(404).json({ error: 'item_not_found' });
  if (exists.order.status === 'locked') return res.status(423).json({ error: 'order_locked' });

  await prisma.orderItem.delete({ where: { id } });
  req.app.get('io')?.to(exists.orderId).emit('order:item:deleted', { orderId: exists.orderId, itemId: id });
  res.status(204).end();
});

module.exports = router;
