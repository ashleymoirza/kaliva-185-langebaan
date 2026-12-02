/**
 * Seed script for Kaliva 185
 *
 * Run: docker compose exec app npx prisma db seed
 * Or:  npx tsx prisma/seed.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Upsert the 6-Sleeper property
  const property = await prisma.property.upsert({
    where: { slug: 'the-6-sleeper' },
    update: {},
    create: {
      name: 'Kaliva 185',
      slug: 'the-6-sleeper',
      shortDesc: 'Luxury 6-sleeper holiday home in Langebaan, South Africa — perfect for families and groups.',
      description: `Experience the ultimate coastal getaway at Kaliva 185, a premium 6-sleeper holiday home nestled in the heart of Langebaan, South Africa. This beautifully appointed property offers spacious living areas, a fully equipped kitchen, and direct access to the breathtaking Langebaan Lagoon.

Perfect for families or small groups, Kaliva 185 combines modern luxury with coastal charm. Enjoy your morning coffee on the balcony overlooking the lagoon, take a short walk to Club Mykonos for lunch, or explore the West Coast National Park just minutes away.

**Amenities:**
- Full kitchen with modern appliances
- Complimentary WiFi
- Secure parking
- Outdoor braai area
- Smart TV with streaming services
- Ceiling fans in all bedrooms
- Linen and towels provided
- No loadshedding (inverter backup)`,
      address: '185 Beach Road',
      city: 'Langebaan',
      province: 'Western Cape',
      country: 'South Africa',
      pricePerNight: 5950,
      maxGuests: 6,
      bedrooms: 3,
      bathrooms: 2,
      amenities: [
        'WiFi',
        'Full Kitchen',
        'Smart TV',
        'Secure Parking',
        'Outdoor Braai',
        'Ceiling Fans',
        'Inverter Backup',
        'Linen Provided',
        'Balcony',
        'Lagoon View',
      ],
      images: [],
      isActive: true,
    },
  });

  console.log(`Property created: ${property.name} (${property.slug})`);
  console.log(`Price: R${property.pricePerNight}/night`);

  // Create test bookings for the next 2 months (for calendar demo)
  const today = new Date();
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const bookings = [
    // A weekend booking in the current month (days 5-8)
    { checkIn: new Date(today.getFullYear(), today.getMonth(), 5), checkOut: new Date(today.getFullYear(), today.getMonth(), 8), name: 'Sarah M.', email: 'sarah@example.com', status: 'CONFIRMED' as const, paymentStatus: 'COMPLETED' as const },
    // A mid-week booking (days 15-18)
    { checkIn: new Date(today.getFullYear(), today.getMonth(), 15), checkOut: new Date(today.getFullYear(), today.getMonth(), 18), name: 'David J.', email: 'david@example.com', status: 'CONFIRMED' as const, paymentStatus: 'COMPLETED' as const },
    // Weekend in next month (days 8-11)
    { checkIn: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 8), checkOut: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 11), name: 'John D.', email: 'john@example.com', status: 'CONFIRMED' as const, paymentStatus: 'COMPLETED' as const },
    // End of next month (days 22-25)
    { checkIn: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 22), checkOut: new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 25), name: 'Lisa R.', email: 'lisa@example.com', status: 'PENDING' as const, paymentStatus: 'PENDING' as const },
  ];

  for (const b of bookings) {
    const nights = Math.ceil((b.checkOut.getTime() - b.checkIn.getTime()) / 86400000);
    await prisma.booking.upsert({
      where: { id: `seed-${b.name.toLowerCase().replace(/\s/g, '-')}` },
      update: {},
      create: {
        id: `seed-${b.name.toLowerCase().replace(/\s/g, '-')}`,
        propertyId: property.id,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        guests: 4,
        totalPrice: nights * 5950,
        status: b.status,
      } as any,
    });
    console.log(`  Booking: ${b.name} — ${b.checkIn.toISOString().split('T')[0]} to ${b.checkOut.toISOString().split('T')[0]}`);
  }

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });