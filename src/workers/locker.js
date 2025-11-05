const cron = require('node-cron');
const prisma = require('../lib/prisma');

// Runs every minute: lock orders with delivery within 24h and not already locked
function startLocker() {
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    const threshold = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find pending/confirmed orders whose delivery time <= threshold
    const candidates = await prisma.order.findMany({
      where: {
        status: { in: ['pending', 'confirmed'] },
      }
    });

    for (const o of candidates) {
      const dt = o.delivery_info?.delivery_datetime ? new Date(o.delivery_info.delivery_datetime) : null;
      if (!dt) continue;
      if (dt <= threshold && o.status !== 'locked') {
        await prisma.order.update({
          where: { id: o.id },
          data: { status: 'locked', locked_at: new Date() }
        });
        // emit event for live UIs (Phase 9)
        global.__io__?.to(o.id).emit('order:locked', { orderId: o.id });
      }
    }
  });
}

module.exports = { startLocker };
