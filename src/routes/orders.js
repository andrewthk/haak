const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');
const crypto = require('crypto');
const { validate, z } = require('../lib/validate');

function genLink() { return crypto.randomBytes(16).toString('hex'); }

const createOrderSchema = z.object({
  body: z.object({
    restaurantId: z.string().min(1),
    customer_details: z.any().optional(),
    delivery_info: z.any().optional()
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

router.post('/', validate(createOrderSchema), async (req, res) => {
  const { restaurantId, customer_details, delivery_info } = req.valid.body;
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
