// C:\Projects\haak\prisma\seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const restaurant = await prisma.restaurant.upsert({
    where: { id: 'r_demo' },
    update: {},
    create: {
      id: 'r_demo',
      name: 'Haak Eatery',
      welcome_message: 'Welcome to Haak corporate catering!',
    },
  });

  const adminPass = await bcrypt.hash('Admin123!', 10);
  await prisma.user.upsert({
    where: { email: 'admin@haak.local' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@haak.local',
      password_hash: adminPass,
      role: 'admin',
      restaurantId: restaurant.id,
    },
  });

  await prisma.menuItem.createMany({
    data: [
      { name: 'Bibimbap Bowl', description: 'Beef or tofu. GF option.', price: 16.50, restaurantId: restaurant.id, active_status: true },
      { name: 'Kimchi Pancake', description: 'Vegetarian', price: 12.00, restaurantId: restaurant.id, active_status: true },
      { name: 'Japchae Noodles', description: 'Gluten-free glass noodles', price: 15.00, restaurantId: restaurant.id, active_status: true },
    ],
    skipDuplicates: true,
  });

  console.log('Seeded restaurant, admin, and sample menu.');
}

main().catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
